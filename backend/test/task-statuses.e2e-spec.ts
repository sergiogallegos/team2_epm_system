import 'reflect-metadata';
import { INestApplication } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { databaseOptions } from '../db/database.config';
import { AppModule } from '../src/app.module';
import { ProjectRole, TaskStatus } from '../src/common/types';
import { configureApp } from '../src/configure-app';
import { TaskStatusDefinition } from '../src/projects/task-status.entity';
import { Task } from '../src/tasks/task.entity';
import { User } from '../src/users/user.entity';

interface Account {
	id: string;
	email: string;
	token: string;
}

type ActorName = 'owner' | 'manager' | 'member' | 'stranger' | 'admin';
type Method = 'get' | 'post' | 'patch' | 'delete';

const PASSWORD = 'Test-password-123';
const NEW_STATUS = { name: 'In Review', category: TaskStatus.IN_PROGRESS, color: '#7A8794' };

let app: INestApplication;
let database: DataSource;
let accounts: Record<ActorName, Account>;
let fixtureUsers: User[];
let projectId: string;
let taskId: string;
let statuses: Record<string, string>;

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

const statusesPath = (): string => `/projects/${projectId}/task-statuses`;

async function loadTask(id = taskId): Promise<Task> {
	return database.getRepository(Task).findOneByOrFail({ id });
}

async function addStatus(body: object = NEW_STATUS): Promise<string> {
	const result = await api('post', statusesPath()).send(body).expect(201);

	return result.body.id as string;
}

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
		manager: await createAccount('manager@example.com'),
		member: await createAccount('member@example.com'),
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
	await api('post', `/projects/${projectId}/members`, 'admin')
		.send({ userId: accounts.manager.id, role: ProjectRole.MANAGER })
		.expect(201);
	await api('post', `/projects/${projectId}/members`, 'admin')
		.send({ userId: accounts.member.id })
		.expect(201);
	const task = await api('post', `/projects/${projectId}/tasks`)
		.send({ title: 'Inspect', assigneeId: accounts.member.id })
		.expect(201);
	taskId = task.body.id as string;
	const listed = await api('get', statusesPath()).expect(200);
	statuses = Object.fromEntries(
		listed.body.map((status: TaskStatusDefinition) => [status.category, status.id]),
	);
});

afterAll(async () => {
	if (app) await app.close();
});

describe('contract 16 default statuses', () => {
	test('a new project has the four defaults in category order', async () => {
		const result = await api('get', statusesPath()).expect(200);
		expect(result.body.map((status: TaskStatusDefinition) => status.name)).toEqual([
			'To Do',
			'In Progress',
			'Done',
			'Cancelled',
		]);
	});

	test('a new task uses the default status', async () => {
		const task = await loadTask();
		expect(task).toMatchObject({ status: TaskStatus.TODO, statusId: statuses.TODO });
	});

	test('a default in another category sets new task status and progress', async () => {
		await api('patch', `/task-statuses/${statuses.IN_PROGRESS}`)
			.send({ isDefault: true })
			.expect(200);
		const result = await api('post', `/projects/${projectId}/tasks`)
			.send({ title: 'Started' })
			.expect(201);
		expect(result.body).toMatchObject({
			status: TaskStatus.IN_PROGRESS,
			statusId: statuses.IN_PROGRESS,
			progress: 25,
		});
	});
});

describe('contracts 44–47 permissions', () => {
	test.each<[ActorName, number]>([
		['owner', 200],
		['manager', 200],
		['member', 200],
		['admin', 200],
		['stranger', 403],
	])('%s listing statuses gets %i', async (actor, status) => {
		await api('get', statusesPath(), actor).expect(status);
	});

	test.each<[ActorName, number]>([
		['owner', 201],
		['manager', 201],
		['admin', 201],
		['member', 403],
		['stranger', 403],
	])('%s creating a status gets %i', async (actor, status) => {
		await api('post', statusesPath(), actor).send(NEW_STATUS).expect(status);
	});

	test.each<ActorName>(['member', 'stranger'])('%s cannot change a status', async (actor) => {
		const path = `/task-statuses/${statuses.DONE}`;
		await api('patch', path, actor).send({ name: 'Finished' }).expect(403);
		await api('patch', `${path}/position`, actor).send({ direction: 'up' }).expect(403);
		await api('delete', path, actor).expect(403);
	});
});

describe('contract 45 create', () => {
	test('adds it to the end of its category', async () => {
		await addStatus();
		const result = await api('get', statusesPath()).expect(200);
		expect(result.body.map((status: TaskStatusDefinition) => status.name)).toEqual([
			'To Do',
			'In Progress',
			'In Review',
			'Done',
			'Cancelled',
		]);
	});

	test.each([
		[{ ...NEW_STATUS, name: '   ' }],
		[{ ...NEW_STATUS, name: 'x'.repeat(41) }],
		[{ ...NEW_STATUS, category: 'BLOCKED' }],
		[{ ...NEW_STATUS, color: 'red' }],
		[{ ...NEW_STATUS, isDefault: true }],
	])('rejects %j', async (body) => {
		await api('post', statusesPath()).send(body).expect(400);
	});
});

describe('contract 46 update', () => {
	const update = (id: string, body: object): request.Test =>
		api('patch', `/task-statuses/${id}`).send(body);

	test('renames and recolors without touching tasks', async () => {
		const result = await update(statuses.TODO, { name: 'Backlog', color: '#123456' }).expect(200);
		expect(result.body).toMatchObject({ name: 'Backlog', color: '#123456', isDefault: true });
		expect((await loadTask()).statusId).toBe(statuses.TODO);
	});

	test('the default moves, and only one remains', async () => {
		await update(statuses.DONE, { isDefault: true }).expect(200);
		const rows = await database
			.getRepository(TaskStatusDefinition)
			.findBy({ projectId, isDefault: true });
		expect(rows.map((status) => status.id)).toEqual([statuses.DONE]);
	});

	test('making a turned-off status the default turns it on', async () => {
		const review = await addStatus();
		await update(review, { isActive: false }).expect(200);
		const result = await update(review, { isDefault: true }).expect(200);
		expect(result.body.isActive).toBe(true);
	});

	test.each([
		['turning off the default', () => statuses.TODO, { isActive: false }],
		['clearing the default directly', () => statuses.TODO, { isDefault: false }],
		['a cancelled default', () => statuses.CANCELLED, { isDefault: true }],
		['cancelling the default', () => statuses.TODO, { category: TaskStatus.CANCELLED }],
		['emptying a category', () => statuses.DONE, { category: TaskStatus.TODO }],
	])('rejects %s', async (_case, id, body) => {
		await update(id(), body).expect(400);
	});

	test('a category change moves tasks and their progress', async () => {
		const review = await addStatus();
		await api('patch', `/tasks/${taskId}`).send({ statusId: review, progress: 60 }).expect(200);
		await update(review, { category: TaskStatus.DONE }).expect(200);
		expect(await loadTask()).toMatchObject({ status: TaskStatus.DONE, progress: 100 });
	});

	test('leaving Done for In Progress is rework at 75', async () => {
		const shipped = await addStatus({ ...NEW_STATUS, name: 'Shipped', category: TaskStatus.DONE });
		await api('patch', `/tasks/${taskId}`).send({ statusId: shipped }).expect(200);
		await update(shipped, { category: TaskStatus.IN_PROGRESS }).expect(200);
		expect(await loadTask()).toMatchObject({ status: TaskStatus.IN_PROGRESS, progress: 75 });
	});

	test('returns 404 for a missing status', async () => {
		await update('00000000-0000-4000-8000-000000000000', { name: 'X' }).expect(404);
	});
});

describe('each open category keeps an active status', () => {
	test.each([
		[
			'turning off',
			() => api('patch', `/task-statuses/${statuses.DONE}`).send({ isActive: false }),
		],
		[
			'moving',
			() =>
				api('patch', `/task-statuses/${statuses.DONE}`).send({ category: TaskStatus.IN_PROGRESS }),
		],
		['deleting', () => api('delete', `/task-statuses/${statuses.DONE}`)],
	])('refuses %s the last active one, even with a turned-off sibling', async (_case, send) => {
		const off = await addStatus({ ...NEW_STATUS, name: 'Off', category: TaskStatus.DONE });
		await api('patch', `/task-statuses/${off}`).send({ isActive: false }).expect(200);
		const result = await send().expect(400);
		expect(result.body.message).toContain('Done needs at least one active status');
	});

	test('allows turning off the last active Cancelled status', async () => {
		await api('patch', `/task-statuses/${statuses.CANCELLED}`)
			.send({ isActive: false })
			.expect(200);
	});

	test('allows it again once another status is active', async () => {
		await addStatus({ ...NEW_STATUS, name: 'Shipped', category: TaskStatus.DONE });
		await api('patch', `/task-statuses/${statuses.DONE}`).send({ isActive: false }).expect(200);
	});
});

describe('contract 44 task counts', () => {
	test('reports how many tasks use each status', async () => {
		const result = await api('get', statusesPath()).expect(200);
		const counts = Object.fromEntries(
			result.body.map((status: TaskStatusDefinition & { taskCount: number }) => [
				status.category,
				status.taskCount,
			]),
		);
		expect(counts).toEqual({ TODO: 1, IN_PROGRESS: 0, DONE: 0, CANCELLED: 0 });
	});
});

describe('contract 25 starting status', () => {
	const createIn = (statusId: string): request.Test =>
		api('post', `/projects/${projectId}/tasks`).send({ title: 'In a column', statusId });

	test('a chosen status sets category and progress', async () => {
		const result = await createIn(statuses.DONE).expect(201);
		expect(result.body).toMatchObject({
			statusId: statuses.DONE,
			status: TaskStatus.DONE,
			progress: 100,
		});
	});

	test('refuses a cancelled status', async () => {
		await createIn(statuses.CANCELLED).expect(400);
	});

	test('refuses a turned-off status', async () => {
		const review = await addStatus();
		await api('patch', `/task-statuses/${review}`).send({ isActive: false }).expect(200);
		await createIn(review).expect(400);
	});

	test('refuses another project’s status', async () => {
		const other = await api('post', '/projects').send({ name: 'Other' }).expect(201);
		const listed = await api('get', `/projects/${other.body.id as string}/task-statuses`).expect(
			200,
		);
		await createIn(listed.body[0].id as string).expect(400);
	});
});

describe('undoing a move', () => {
	const moveAndUndo = async (actor: ActorName): Promise<void> => {
		const patch = (body: object, by = actor): request.Test =>
			api('patch', `/tasks/${taskId}`, by).send(body);
		await patch({ progress: 40, assigneeId: accounts.member.id }, 'owner').expect(200);
		await patch({ statusId: statuses.DONE }).expect(200);
		expect((await loadTask()).progress).toBe(100);
		await patch({ statusId: statuses.TODO, progress: 40 }).expect(200);
		expect(await loadTask()).toMatchObject({
			statusId: statuses.TODO,
			status: TaskStatus.TODO,
			progress: 40,
		});
	};

	test.each<ActorName>(['owner', 'member'])(
		'%s restores the previous status and progress together',
		moveAndUndo,
	);
});

describe('contract 46 reorder', () => {
	const names = async (): Promise<string[]> => {
		const result = await api('get', statusesPath()).expect(200);

		return result.body.map((status: TaskStatusDefinition) => status.name);
	};

	test('swaps within the category', async () => {
		const review = await addStatus();
		await api('patch', `/task-statuses/${review}/position`).send({ direction: 'up' }).expect(200);
		expect((await names()).slice(1, 3)).toEqual(['In Review', 'In Progress']);
	});

	test('does nothing at the end of a category', async () => {
		const before = await names();
		await api('patch', `/task-statuses/${statuses.DONE}/position`)
			.send({ direction: 'down' })
			.expect(200);
		expect(await names()).toEqual(before);
	});

	test('rejects an unknown direction', async () => {
		await api('patch', `/task-statuses/${statuses.DONE}/position`)
			.send({ direction: 'left' })
			.expect(400);
	});
});

describe('contract 47 delete', () => {
	test('moves its tasks to the first status of the category', async () => {
		const review = await addStatus();
		await api('patch', `/tasks/${taskId}`).send({ statusId: review, progress: 60 }).expect(200);
		await api('delete', `/task-statuses/${review}`).expect(204);
		expect(await loadTask()).toMatchObject({
			statusId: statuses.IN_PROGRESS,
			status: TaskStatus.IN_PROGRESS,
			progress: 60,
		});
	});

	test('repoints cancelled tasks that would restore to it', async () => {
		const review = await addStatus();
		await api('patch', `/tasks/${taskId}`).send({ statusId: review }).expect(200);
		await api('post', `/tasks/${taskId}/cancel`).expect(200);
		await api('delete', `/task-statuses/${review}`).expect(204);
		const restored = await api('post', `/tasks/${taskId}/restore`).expect(200);
		expect(restored.body.statusId).toBe(statuses.IN_PROGRESS);
	});

	test('rejects deleting the default', async () => {
		await addStatus({ ...NEW_STATUS, category: TaskStatus.TODO });
		await api('delete', `/task-statuses/${statuses.TODO}`).expect(400);
	});

	test('rejects deleting the last status of a category', async () => {
		await api('delete', `/task-statuses/${statuses.DONE}`).expect(400);
	});

	test('a rejected delete changes nothing', async () => {
		await api('delete', `/task-statuses/${statuses.TODO}`).expect(400);
		expect((await loadTask()).statusId).toBe(statuses.TODO);
	});
});

describe('choosing a status on a task', () => {
	const patch = (body: object, actor: ActorName = 'owner'): request.Test =>
		api('patch', `/tasks/${taskId}`, actor).send(body);

	test('a status ID sets the category and progress', async () => {
		const result = await patch({ statusId: statuses.DONE }).expect(200);
		expect(result.body).toMatchObject({ status: TaskStatus.DONE, progress: 100 });
	});

	test('moving within a category keeps progress', async () => {
		const review = await addStatus();
		await patch({ statusId: statuses.IN_PROGRESS, progress: 60 }).expect(200);
		const result = await patch({ statusId: review }).expect(200);
		expect(result.body).toMatchObject({ statusId: review, progress: 60 });
	});

	test('a category uses its first active status', async () => {
		const review = await addStatus();
		await api('patch', `/task-statuses/${statuses.IN_PROGRESS}`)
			.send({ isActive: false })
			.expect(200);
		const result = await api('patch', `/tasks/${taskId}/status`)
			.send({ status: TaskStatus.IN_PROGRESS })
			.expect(200);
		expect(result.body.statusId).toBe(review);
	});

	test('resending the current category keeps a custom status', async () => {
		const review = await addStatus();
		await patch({ statusId: review }).expect(200);
		const result = await patch({ status: TaskStatus.IN_PROGRESS }).expect(200);
		expect(result.body.statusId).toBe(review);
	});

	test('rejects another project’s status', async () => {
		const other = await api('post', '/projects').send({ name: 'Other' }).expect(201);
		const listed = await api('get', `/projects/${other.body.id as string}/task-statuses`).expect(
			200,
		);
		await patch({ statusId: listed.body[0].id }).expect(400);
	});

	test('rejects a turned-off status', async () => {
		const review = await addStatus();
		await api('patch', `/task-statuses/${review}`).send({ isActive: false }).expect(200);
		await patch({ statusId: review }).expect(400);
	});

	test('a task keeps a status that is later turned off', async () => {
		const review = await addStatus();
		await patch({ statusId: review }).expect(200);
		await api('patch', `/task-statuses/${review}`).send({ isActive: false }).expect(200);
		expect((await loadTask()).statusId).toBe(review);
		await patch({ statusId: review, progress: 90 }).expect(200);
	});

	test('rejects a status and a status ID together', async () => {
		await patch({ status: TaskStatus.DONE, statusId: statuses.DONE }).expect(400);
	});

	test('the assignee can choose a status', async () => {
		await patch({ statusId: statuses.DONE }, 'member').expect(200);
	});
});

describe('contract 48 cancel and restore', () => {
	const cancel = (actor: ActorName = 'owner'): request.Test =>
		api('post', `/tasks/${taskId}/cancel`, actor);
	const restore = (actor: ActorName = 'owner'): request.Test =>
		api('post', `/tasks/${taskId}/restore`, actor);

	test.each<[ActorName, number]>([
		['owner', 200],
		['manager', 200],
		['admin', 200],
		['member', 200],
		['stranger', 403],
	])('%s cancelling gets %i', async (actor, status) => {
		await cancel(actor).expect(status);
	});

	test('cancelling keeps progress and remembers the status', async () => {
		const review = await addStatus();
		await api('patch', `/tasks/${taskId}`).send({ statusId: review, progress: 60 }).expect(200);
		const result = await cancel().expect(200);
		expect(result.body).toMatchObject({
			status: TaskStatus.CANCELLED,
			statusId: statuses.CANCELLED,
			prevStatusId: review,
			progress: 60,
		});
	});

	test('restore returns to the previous status and progress', async () => {
		const review = await addStatus();
		await api('patch', `/tasks/${taskId}`).send({ statusId: review, progress: 60 }).expect(200);
		await cancel().expect(200);
		const result = await restore().expect(200);
		expect(result.body).toMatchObject({
			status: TaskStatus.IN_PROGRESS,
			statusId: review,
			prevStatusId: null,
			progress: 60,
		});
	});

	test('restoring a Done task stays complete', async () => {
		await api('patch', `/tasks/${taskId}`).send({ statusId: statuses.DONE }).expect(200);
		await cancel().expect(200);
		const result = await restore().expect(200);
		expect(result.body).toMatchObject({ status: TaskStatus.DONE, progress: 100 });
	});

	test('a Member can restore, and someone outside the project cannot', async () => {
		await cancel().expect(200);
		await restore('stranger').expect(403);
		await restore('member').expect(200);
	});

	test('cancelling twice keeps the original status to restore', async () => {
		await cancel().expect(200);
		await cancel().expect(200);
		const result = await restore().expect(200);
		expect(result.body.statusId).toBe(statuses.TODO);
	});

	test('restoring a task that is not cancelled changes nothing', async () => {
		const result = await restore().expect(200);
		expect(result.body.statusId).toBe(statuses.TODO);
	});

	test('falls back to To Do when the remembered status is gone', async () => {
		await cancel().expect(200);
		await database.query('UPDATE tasks SET prev_status_id = NULL WHERE id = $1', [taskId]);
		const result = await restore().expect(200);
		expect(result.body.statusId).toBe(statuses.TODO);
	});

	test.each([[{ status: TaskStatus.CANCELLED }], [{ statusId: 'cancelled' }]])(
		'a Member can cancel through an update with %j',
		async (body) => {
			const sent = 'statusId' in body ? { statusId: statuses.CANCELLED } : body;
			const result = await api('patch', `/tasks/${taskId}`, 'member').send(sent).expect(200);
			expect(result.body.status).toBe(TaskStatus.CANCELLED);
		},
	);

	test('a Member can restore a cancelled task by choosing another status', async () => {
		await cancel().expect(200);
		const result = await api('patch', `/tasks/${taskId}`, 'member')
			.send({ status: TaskStatus.TODO })
			.expect(200);
		expect(result.body.status).toBe(TaskStatus.TODO);
	});
});

describe('cancelled tasks in lists', () => {
	const titles = async (query = ''): Promise<string[]> => {
		const result = await api('get', `/projects/${projectId}/tasks${query}`).expect(200);

		return result.body.map((task: Task) => task.title);
	};

	beforeEach(async () => {
		await api('post', `/tasks/${taskId}/cancel`).expect(200);
		await api('post', `/projects/${projectId}/tasks`)
			.send({ title: 'Open', assigneeId: accounts.member.id })
			.expect(201);
	});

	test('are hidden by default', async () => {
		expect(await titles()).toEqual(['Open']);
	});

	test('appear when requested', async () => {
		expect(await titles('?includeCancelled=true')).toEqual(['Inspect', 'Open']);
	});

	test('sort after Done', async () => {
		await api('patch', `/tasks/${taskId}`).send({ title: 'Inspect' }).expect(200);
		expect(await titles('?includeCancelled=true&sort=status')).toEqual(['Open', 'Inspect']);
	});

	test('rejects a non-boolean value', async () => {
		await api('get', `/projects/${projectId}/tasks?includeCancelled=maybe`).expect(400);
	});

	test('are left out of open counts', async () => {
		const result = await api('get', `/projects/${projectId}/open-task-counts`).expect(200);
		expect(result.body).toEqual([{ assigneeId: accounts.member.id, count: 1 }]);
	});

	test('are left out of personal tasks and counts', async () => {
		const tasks = await api('get', '/dashboard/tasks', 'member').expect(200);
		expect(tasks.body.map((task: Task) => task.title)).toEqual(['Open']);
		const summary = await api('get', '/dashboard/summary', 'member').expect(200);
		expect(summary.body).toEqual({ todo: 1, inProgress: 0, done: 0 });
	});
});
