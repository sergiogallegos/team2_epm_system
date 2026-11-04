import 'reflect-metadata';
import { INestApplication } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { databaseOptions } from '../db/database.config';
import { AppModule } from '../src/app.module';
import { TaskPriority, TaskStatus } from '../src/common/types';
import { configureApp } from '../src/configure-app';
import { Task } from '../src/tasks/task.entity';
import { User } from '../src/users/user.entity';

interface Account {
	id: string;
	email: string;
	token: string;
}

type ActorName = 'owner' | 'member' | 'other' | 'stranger' | 'admin';
type Method = 'get' | 'post' | 'patch' | 'delete';

const PASSWORD = 'Test-password-123';
const MISSING_ID = '00000000-0000-4000-8000-000000000000';

let app: INestApplication;
let database: DataSource;
let accounts: Record<ActorName, Account>;
let fixtureUsers: User[];
let projectId: string;
let taskId: string;

async function createAccount(email: string, isAdmin = false): Promise<Account> {
	const response = await request(app.getHttpServer())
		.post('/auth/register')
		.send({ email, firstName: email.split('@')[0], lastName: 'Test', password: PASSWORD })
		.expect(201);
	const id = response.body.id as string;
	// Test fixture only: public HTTP registration must never grant admin access.
	if (isAdmin) await database.getRepository(User).update(id, { isAdmin });
	const login = await request(app.getHttpServer())
		.post('/auth/login')
		.send({ email, password: PASSWORD })
		.expect(200);

	return { id, email, token: login.body.accessToken as string };
}

function api(method: Method, path: string, actor: ActorName = 'owner'): request.Test {
	return request(app.getHttpServer())[method](path).auth(accounts[actor].token, { type: 'bearer' });
}

async function createTask(title: string, body: object = {}): Promise<string> {
	const result = await api('post', `/projects/${projectId}/tasks`)
		.send({ title, ...body })
		.expect(201);

	return result.body.id as string;
}

const patchTask = (id: string, body: object, actor: ActorName = 'owner'): request.Test =>
	api('patch', `/tasks/${id}`, actor).send(body);

const listNumbers = async (query: string): Promise<number[]> => {
	const result = await api('get', `/projects/${projectId}/tasks?${query}`).expect(200);

	return result.body.map((task: Task) => task.taskNumber);
};

beforeAll(async () => {
	await ConfigModule.forRoot();
	const url = new ConfigService().getOrThrow<string>('TEST_DATABASE_URL');

	if (new URL(url).pathname !== '/epms_test')
		throw new Error('TEST_DATABASE_URL must target epms_test.');

	process.env.DATABASE_URL = url;
	process.env.JWT_SECRET = 'test-only-secret-with-more-than-32-characters';
	process.env.FRONTEND_ORIGIN = 'http://localhost:5173';
	const migrationDatabase = await new DataSource(databaseOptions(new ConfigService())).initialize();

	try {
		await migrationDatabase.runMigrations({ transaction: 'all' });
	} finally {
		await migrationDatabase.destroy();
	}

	const module = await Test.createTestingModule({ imports: [AppModule] }).compile();
	app = module.createNestApplication();
	app.useLogger(false);
	configureApp(app);
	await app.init();
	database = app.get(DataSource);
	await database.query('TRUNCATE TABLE tasks, project_members, projects, users CASCADE');
	accounts = {
		owner: await createAccount('owner@example.com'),
		member: await createAccount('member@example.com'),
		other: await createAccount('other@example.com'),
		stranger: await createAccount('stranger@example.com'),
		admin: await createAccount('admin@example.com', true),
	};
	fixtureUsers = await database
		.getRepository(User)
		.createQueryBuilder('user')
		.addSelect('user.passwordHash')
		.getMany();
});

beforeEach(async () => {
	await database.query('TRUNCATE TABLE tasks, project_members, projects, users CASCADE');
	await database.getRepository(User).insert(fixtureUsers);
	const project = await api('post', '/projects').send({ name: 'Bridge' }).expect(201);
	projectId = project.body.id as string;

	for (const name of ['member', 'other'] as const)
		await api('post', `/projects/${projectId}/members`, 'admin')
			.send({ userId: accounts[name].id })
			.expect(201);

	taskId = await createTask('Inspect pier', { assigneeId: accounts.member.id });
});

afterAll(async () => {
	if (app) await app.close();
});

describe('contract 25 task defaults and numbers', () => {
	test('a new task has the default fields', async () => {
		const result = await api('post', `/projects/${projectId}/tasks`)
			.send({ title: 'New' })
			.expect(201);
		expect(result.body).toMatchObject({
			taskNumber: 2,
			priority: TaskPriority.MEDIUM,
			progress: 0,
			startDate: null,
			estimatedHours: null,
		});
	});

	test('numbers restart in each project', async () => {
		const other = await api('post', '/projects').send({ name: 'Other' }).expect(201);
		const result = await api('post', `/projects/${other.body.id as string}/tasks`)
			.send({ title: 'First' })
			.expect(201);
		expect(result.body.taskNumber).toBe(1);
	});

	test('concurrent creators receive different numbers', async () => {
		await Promise.all(Array.from({ length: 10 }, (_, index) => createTask(`Task ${index}`)));
		expect((await listNumbers('sort=number')).length).toBe(11);
		expect(new Set(await listNumbers('sort=number')).size).toBe(11);
	});

	test('a deleted task number is not reused', async () => {
		await api('delete', `/tasks/${taskId}`).expect(204);
		const result = await api('post', `/projects/${projectId}/tasks`)
			.send({ title: 'After delete' })
			.expect(201);
		expect(result.body.taskNumber).toBe(2);
	});

	test('the counter is not exposed on projects', async () => {
		const result = await api('get', `/projects/${projectId}`).expect(200);
		expect(result.body).not.toHaveProperty('nextTaskNumber');
	});

	test('the database rejects a duplicate number', async () => {
		await expect(
			database.query(
				`INSERT INTO tasks (project_id, task_number, title, status, status_id)
				 SELECT project_id, 1, 'Dup', status, status_id FROM tasks WHERE id = $1`,
				[taskId],
			),
		).rejects.toMatchObject({ code: '23505' });
	});
});

describe('contract 41 update a task', () => {
	test('saves every editable field', async () => {
		const result = await patchTask(taskId, {
			title: 'Renamed',
			description: 'Details',
			assigneeId: accounts.other.id,
			priority: TaskPriority.HIGH,
			startDate: '2026-11-02',
			dueDate: '2026-11-13',
			progress: 40,
			estimatedHours: 16.5,
		}).expect(200);
		expect(result.body).toMatchObject({
			title: 'Renamed',
			description: 'Details',
			assigneeId: accounts.other.id,
			priority: TaskPriority.HIGH,
			startDate: '2026-11-02',
			dueDate: '2026-11-13',
			progress: 40,
			estimatedHours: 16.5,
		});
	});

	test('changes only the fields sent', async () => {
		await patchTask(taskId, { priority: TaskPriority.LOW }).expect(200);
		const result = await patchTask(taskId, { progress: 10 }).expect(200);
		expect(result.body).toMatchObject({
			priority: TaskPriority.LOW,
			assigneeId: accounts.member.id,
			title: 'Inspect pier',
		});
	});

	test('clears the fields that may be empty', async () => {
		await patchTask(taskId, {
			startDate: '2026-11-02',
			dueDate: '2026-11-03',
			estimatedHours: 2,
		}).expect(200);
		const result = await patchTask(taskId, {
			assigneeId: null,
			startDate: null,
			dueDate: null,
			estimatedHours: null,
		}).expect(200);
		expect(result.body).toMatchObject({
			assigneeId: null,
			startDate: null,
			dueDate: null,
			estimatedHours: null,
		});
	});

	test.each([
		[{ title: ' ' }],
		[{ title: null }],
		[{ progress: 101 }],
		[{ progress: -1 }],
		[{ progress: 1.5 }],
		[{ estimatedHours: -1 }],
		[{ priority: 'URGENT' }],
		[{ startDate: '2026-02-30' }],
		[{ status: 'BLOCKED' }],
		[{ taskNumber: 9 }],
		[{ projectId: MISSING_ID }],
	])('rejects invalid input %j', async (body) => {
		await patchTask(taskId, body).expect(400);
	});

	test('rejects a due date before the start date and keeps the task', async () => {
		await patchTask(taskId, { startDate: '2026-11-10' }).expect(200);
		await patchTask(taskId, { dueDate: '2026-11-09' }).expect(400);
		const task = await database.getRepository(Task).findOneByOrFail({ id: taskId });
		expect(task.dueDate).toBeNull();
	});

	test('the due date endpoint applies the same date order', async () => {
		await patchTask(taskId, { startDate: '2026-11-10' }).expect(200);
		await api('patch', `/tasks/${taskId}/due-date`).send({ dueDate: '2026-11-09' }).expect(400);
	});

	test('the database rejects a due date before the start date', async () => {
		await expect(
			database.query(
				`UPDATE tasks SET start_date='2026-11-10', due_date='2026-11-09' WHERE id=$1`,
				[taskId],
			),
		).rejects.toMatchObject({ code: '23514' });
	});

	test('rejects an assignee outside the project', async () => {
		await patchTask(taskId, { assigneeId: accounts.stranger.id }).expect(400);
	});

	test('returns 404 for a missing task', async () => {
		await patchTask(MISSING_ID, { title: 'Missing' }).expect(404);
	});
});

describe('decision 22 Member editing', () => {
	test.each([
		[{ status: TaskStatus.IN_PROGRESS, progress: 60 }],
		[{ title: 'Mine now' }],
		[{ description: 'Edited' }],
		[{ priority: TaskPriority.HIGH }],
		[{ dueDate: '2026-12-01' }],
		[{ assigneeId: null }],
		[{ estimatedHours: 3 }],
		[{ progress: 50, title: 'Mixed' }],
	])('a Member can send %j', async (body) => {
		const result = await patchTask(taskId, body, 'member').expect(200);
		expect(result.body).toMatchObject(body);
	});

	test('a Member can edit a task assigned to someone else', async () => {
		await patchTask(taskId, { progress: 50, title: 'Shared' }, 'other').expect(200);
		const task = await database.getRepository(Task).findOneByOrFail({ id: taskId });
		expect(task).toMatchObject({ progress: 50, title: 'Shared' });
	});

	test('a Member cannot delete a task', async () => {
		await api('delete', `/tasks/${taskId}`, 'member').expect(403);
	});

	test('someone outside the project cannot change progress', async () => {
		await patchTask(taskId, { progress: 50 }, 'stranger').expect(403);
	});

	test('an administrator can edit any field', async () => {
		await patchTask(taskId, { title: 'Reviewed' }, 'admin').expect(200);
	});
});

describe('contract 49 applied to status changes', () => {
	const setStatus = (status: TaskStatus): request.Test =>
		api('patch', `/tasks/${taskId}/status`).send({ status });

	test('the status endpoint moves progress', async () => {
		const result = await setStatus(TaskStatus.IN_PROGRESS).expect(200);
		expect(result.body.progress).toBe(25);
	});

	test('Done then In Progress is rework at 75', async () => {
		await setStatus(TaskStatus.DONE).expect(200);
		const result = await setStatus(TaskStatus.IN_PROGRESS).expect(200);
		expect(result.body.progress).toBe(75);
	});

	test('the general update moves progress with status', async () => {
		const result = await patchTask(taskId, { status: TaskStatus.DONE }).expect(200);
		expect(result.body.progress).toBe(100);
	});

	test('an explicit progress wins, as undo needs', async () => {
		await patchTask(taskId, { progress: 40 }).expect(200);
		const moved = await patchTask(taskId, { status: TaskStatus.DONE }).expect(200);
		expect(moved.body.progress).toBe(100);
		const undone = await patchTask(taskId, {
			status: TaskStatus.TODO,
			progress: 40,
		}).expect(200);
		expect(undone.body).toMatchObject({ status: TaskStatus.TODO, progress: 40 });
	});

	test('resending the same status keeps progress', async () => {
		await patchTask(taskId, { status: TaskStatus.IN_PROGRESS, progress: 60 }).expect(200);
		const result = await setStatus(TaskStatus.IN_PROGRESS).expect(200);
		expect(result.body.progress).toBe(60);
	});
});

describe('contract 42 delete a task', () => {
	test.each<[ActorName, number]>([
		['owner', 204],
		['admin', 204],
		['member', 403],
		['other', 403],
		['stranger', 403],
	])('%s gets %i', async (actor, status) => {
		await api('delete', `/tasks/${taskId}`, actor).expect(status);
	});

	test('removes the task', async () => {
		await api('delete', `/tasks/${taskId}`).expect(204);
		expect(await database.getRepository(Task).countBy({ id: taskId })).toBe(0);
	});

	test('returns 404 for a missing task', async () => {
		await api('delete', `/tasks/${MISSING_ID}`).expect(404);
	});
});

describe('contract 43 search, filter, and sort', () => {
	beforeEach(async () => {
		await patchTask(taskId, {
			startDate: '2026-11-02',
			dueDate: '2026-11-13',
			progress: 60,
		}).expect(200);
		const second = await createTask('alpha survey', { assigneeId: accounts.other.id });
		await patchTask(second, {
			startDate: '2026-11-07',
			dueDate: '2026-11-08',
			status: TaskStatus.DONE,
		}).expect(200);
		await createTask('100% complete_check');
	});

	test('lists by number by default', async () => {
		expect(await listNumbers('')).toEqual([1, 2, 3]);
	});

	test('searches titles without case', async () => {
		expect(await listNumbers('search=SURVEY')).toEqual([2]);
	});

	test.each([
		['%25', [3]],
		['_', [3]],
		['nomatch', []],
	])('treats search %s literally', async (search, expected) => {
		expect(await listNumbers(`search=${search}`)).toEqual(expected);
	});

	test('finds a task by number with #', async () => {
		expect(await listNumbers('search=%231')).toEqual([1]);
	});

	test('a bare number matches the task number and titles containing it', async () => {
		expect(await listNumbers('search=1')).toEqual([1, 3]);
	});

	test('a number too long to be stored is only a title search', async () => {
		expect(await listNumbers('search=1234567890')).toEqual([]);
	});

	test('a number also matches titles containing it', async () => {
		expect(await listNumbers('search=100')).toEqual([3]);
		expect(await listNumbers('search=3')).toEqual([3]);
	});

	test('filters by one assignee', async () => {
		expect(await listNumbers(`assignees=${accounts.other.id}`)).toEqual([2]);
	});

	test('filters by unassigned', async () => {
		expect(await listNumbers('assignees=unassigned')).toEqual([3]);
	});

	test('filters by several assignees and unassigned', async () => {
		expect(await listNumbers(`assignees=${accounts.member.id},unassigned`)).toEqual([1, 3]);
	});

	test.each([
		['number', 'desc', [3, 2, 1]],
		['title', 'asc', [3, 2, 1]],
		['status', 'desc', [2, 1, 3]],
		['progress', 'desc', [2, 1, 3]],
		['assignee', 'asc', [1, 2, 3]],
		['startDate', 'desc', [2, 1, 3]],
		['dueDate', 'asc', [2, 1, 3]],
	])('sorts by %s %s, with empty values last', async (sort, direction, expected) => {
		expect(await listNumbers(`sort=${sort}&direction=${direction}`)).toEqual(expected);
	});

	test('sorts by working-day duration, not calendar days', async () => {
		// Task 2 spans a weekend only (0 working days); task 1 spans 10 working days.
		expect(await listNumbers('sort=duration&direction=asc')).toEqual([2, 1, 3]);
	});

	test('pages after sorting', async () => {
		expect(await listNumbers('sort=number&direction=desc&offset=1&limit=1')).toEqual([2]);
	});

	test.each(['sort=password_hash', 'direction=sideways', 'assignees=not-an-id', 'limit=101'])(
		'rejects %s',
		async (query) => {
			await api('get', `/projects/${projectId}/tasks?${query}`).expect(400);
		},
	);
});

describe('contract 64 open task counts', () => {
	const counts = async (actor: ActorName = 'owner'): Promise<Record<string, number>> => {
		const result = await api('get', `/projects/${projectId}/open-task-counts`, actor).expect(200);

		return Object.fromEntries(
			result.body.map((row: { assigneeId: string | null; count: number }) => [
				row.assigneeId ?? 'unassigned',
				row.count,
			]),
		);
	};

	test('counts open tasks per assignee and unassigned', async () => {
		await createTask('Open');
		expect(await counts()).toEqual({ [accounts.member.id]: 1, unassigned: 1 });
	});

	test('excludes Done tasks', async () => {
		await patchTask(taskId, { status: TaskStatus.DONE }).expect(200);
		expect(await counts()).toEqual({});
	});

	test('a Member can read counts', async () => {
		expect(await counts('member')).toEqual({ [accounts.member.id]: 1 });
	});

	test('someone outside the project cannot', async () => {
		await api('get', `/projects/${projectId}/open-task-counts`, 'stranger').expect(403);
	});
});

describe('contract 65 task counts for the member filter', () => {
	const counts = async (
		query = '',
		actor: ActorName = 'owner',
	): Promise<Record<string, number>> => {
		const result = await api('get', `/projects/${projectId}/task-counts${query}`, actor).expect(
			200,
		);

		return Object.fromEntries(
			result.body.map((row: { assigneeId: string | null; count: number }) => [
				row.assigneeId ?? 'unassigned',
				row.count,
			]),
		);
	};

	test('counts Done tasks like the List shows them', async () => {
		await createTask('Unassigned');
		await patchTask(taskId, { status: TaskStatus.DONE }).expect(200);
		expect(await counts()).toEqual({ [accounts.member.id]: 1, unassigned: 1 });
	});

	test('counts cancelled tasks only when they are shown', async () => {
		await api('post', `/tasks/${taskId}/cancel`).expect(200);
		expect(await counts()).toEqual({});
		expect(await counts('?includeCancelled=true')).toEqual({ [accounts.member.id]: 1 });
	});

	test('a Member can read counts', async () => {
		expect(await counts('', 'member')).toEqual({ [accounts.member.id]: 1 });
	});

	test('rejects a malformed flag, and someone outside the project', async () => {
		await api('get', `/projects/${projectId}/task-counts?includeCancelled=maybe`).expect(400);
		await api('get', `/projects/${projectId}/task-counts`, 'stranger').expect(403);
	});
});
