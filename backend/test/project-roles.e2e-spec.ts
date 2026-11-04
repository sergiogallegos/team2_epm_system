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
import { ProjectMember } from '../src/projects/project.entity';
import { Task } from '../src/tasks/task.entity';
import { User } from '../src/users/user.entity';

interface Account {
	id: string;
	email: string;
	token: string;
}

type ActorName = 'owner' | 'manager' | 'member' | 'stranger' | 'admin';

const PASSWORD = 'Test-password-123';
const MISSING_ID = '00000000-0000-4000-8000-000000000000';

let app: INestApplication;
let database: DataSource;
let accounts: Record<ActorName, Account>;
let fixtureUsers: User[];
let projectId: string;
let memberTaskId: string;
let openTaskId: string;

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

function api(
	method: 'get' | 'post' | 'patch' | 'delete',
	path: string,
	actor: ActorName,
): request.Test {
	return request(app.getHttpServer())[method](path).auth(accounts[actor].token, { type: 'bearer' });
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
		// No one but the admin has admin access: every other right comes from the project role.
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
	const project = await api('post', '/projects', 'owner').send({ name: 'Bridge' }).expect(201);
	projectId = project.body.id as string;
	await api('post', `/projects/${projectId}/members`, 'admin')
		.send({ userId: accounts.manager.id, role: ProjectRole.MANAGER })
		.expect(201);
	await api('post', `/projects/${projectId}/members`, 'admin')
		.send({ userId: accounts.member.id })
		.expect(201);
	const memberTask = await api('post', `/projects/${projectId}/tasks`, 'owner')
		.send({ title: 'Assigned to member', assigneeId: accounts.member.id })
		.expect(201);
	memberTaskId = memberTask.body.id as string;
	const openTask = await api('post', `/projects/${projectId}/tasks`, 'owner')
		.send({ title: 'Unassigned' })
		.expect(201);
	openTaskId = openTask.body.id as string;
});

afterAll(async () => {
	if (app) await app.close();
});

const MANAGING: [ActorName, number][] = [
	['owner', 200],
	['manager', 200],
	['admin', 200],
	['member', 403],
	['stranger', 403],
];
const READING: [ActorName, number][] = [
	['owner', 200],
	['manager', 200],
	['member', 200],
	['admin', 200],
	['stranger', 403],
];
const expectCreated = (status: number): number => (status === 200 ? 201 : status);

describe('contract 39 permission matrix: management', () => {
	test.each(MANAGING)('%s editing a project returns %i', async (actor, status) => {
		await api('patch', `/projects/${projectId}`, actor).send({ name: 'Renamed' }).expect(status);
	});

	test.each(MANAGING)('%s changing a member role returns %i', async (actor, status) => {
		await api('patch', `/projects/${projectId}/members/${accounts.member.id}`, actor)
			.send({ role: ProjectRole.MANAGER })
			.expect(status);
	});
});

describe('contract 39 permission matrix: reading', () => {
	test.each(READING)('%s reading the project returns %i', async (actor, status) => {
		await api('get', `/projects/${projectId}`, actor).expect(status);
	});

	test.each(READING)('%s listing members returns %i', async (actor, status) => {
		await api('get', `/projects/${projectId}/members`, actor).expect(status);
	});

	test.each(READING)('%s listing tasks returns %i', async (actor, status) => {
		await api('get', `/projects/${projectId}/tasks`, actor).expect(status);
	});

	test.each(READING)('%s reading metrics returns %i', async (actor, status) => {
		await api('get', `/projects/${projectId}/metrics`, actor).expect(status);
	});
});

describe('task editing: any member, never an outsider', () => {
	test.each(READING)('%s creating a task gets %i, or 201 when allowed', async (actor, status) => {
		await api('post', `/projects/${projectId}/tasks`, actor)
			.send({ title: 'New' })
			.expect(expectCreated(status));
	});

	test.each(READING)('%s assigning a task returns %i', async (actor, status) => {
		await api('patch', `/tasks/${openTaskId}/assignee`, actor)
			.send({ userId: accounts.member.id })
			.expect(status);
	});

	test.each(READING)('%s setting a due date returns %i', async (actor, status) => {
		await api('patch', `/tasks/${openTaskId}/due-date`, actor)
			.send({ dueDate: '2026-12-01' })
			.expect(status);
	});

	test.each(MANAGING)(
		'%s deleting a task returns %i, or 204 when allowed',
		async (actor, status) => {
			await api('delete', `/tasks/${openTaskId}`, actor).expect(status === 200 ? 204 : status);
		},
	);
});

describe('contract 50 project metrics', () => {
	test('returns the metrics and leaves out a cancelled task', async () => {
		await api('patch', `/tasks/${memberTaskId}`, 'owner').send({ progress: 50 }).expect(200);
		await api('post', `/tasks/${openTaskId}/cancel`, 'owner').expect(200);

		const result = await api('get', `/projects/${projectId}/metrics`, 'member').expect(200);

		expect(result.body).toMatchObject({
			pp: 50,
			planned: 0,
			dg: 50,
			spi: 1,
			proy: null,
			health: 100,
			startDate: null,
			endDate: null,
		});
	});

	test('includes the Dashboard data, with names but no emails', async () => {
		const result = await api('get', `/projects/${projectId}/metrics`, 'member').expect(200);
		expect(result.body).toMatchObject({
			healthLabel: 'HEALTHY',
			hasEnoughData: false,
			unassigned: 1,
		});
		expect(result.body.workload.length).toBeGreaterThanOrEqual(3);
		expect(JSON.stringify(result.body)).not.toContain('@example.com');
		expect(new Date(result.body.updatedAt as string).getTime()).not.toBeNaN();
	});

	test('uses the date the browser sends, so a task due today is not yet overdue', async () => {
		await api('patch', `/tasks/${memberTaskId}`, 'owner')
			.send({ dueDate: '2026-11-02' })
			.expect(200);
		const onTheDay = await api('get', `/projects/${projectId}/metrics?today=2026-11-02`, 'member');
		const dayAfter = await api('get', `/projects/${projectId}/metrics?today=2026-11-03`, 'member');
		expect(onTheDay.body.health).toBe(100);
		expect(dayAfter.body.health).toBe(90);
	});

	test.each(['nope', '2026-13-01', '2026-11-2', '2026-11-02T00:00:00Z'])(
		'rejects today=%s',
		async (today) => {
			await api('get', `/projects/${projectId}/metrics?today=${today}`, 'owner').expect(400);
		},
	);

	test('returns 404 for a missing project', async () => {
		await api('get', `/projects/${MISSING_ID}/metrics`, 'admin').expect(404);
	});

	test('rejects a malformed project ID', async () => {
		await api('get', '/projects/not-a-uuid/metrics', 'owner').expect(400);
	});
});

describe('contract 28 task status by project role', () => {
	test.each<[ActorName, number]>([
		['owner', 200],
		['manager', 200],
		['member', 200],
		['admin', 200],
		['stranger', 403],
	])('%s updating an assigned task returns %i', async (actor, status) => {
		await api('patch', `/tasks/${memberTaskId}/status`, actor)
			.send({ status: TaskStatus.IN_PROGRESS })
			.expect(status);
	});

	test('a Member can update a task assigned to nobody', async () => {
		await api('patch', `/tasks/${openTaskId}/status`, 'member')
			.send({ status: TaskStatus.DONE })
			.expect(200);
		const task = await database.getRepository(Task).findOneByOrFail({ id: openTaskId });
		expect(task.status).toBe(TaskStatus.DONE);
	});

	test('a rejected status change leaves the task unchanged', async () => {
		await api('patch', `/tasks/${openTaskId}/status`, 'stranger')
			.send({ status: TaskStatus.DONE })
			.expect(403);
		const task = await database.getRepository(Task).findOneByOrFail({ id: openTaskId });
		expect(task.status).toBe(TaskStatus.TODO);
	});
});

describe('contract 63 read a project', () => {
	test('reports the requesting role and member count', async () => {
		const result = await api('get', `/projects/${projectId}`, 'manager').expect(200);
		expect(result.body).toMatchObject({ myRole: ProjectRole.MANAGER, memberCount: 3 });
	});

	test('reports no role for an administrator outside the project', async () => {
		const result = await api('get', `/projects/${projectId}`, 'admin').expect(200);
		expect(result.body.myRole).toBeNull();
	});

	test('returns 404 for a missing project', async () => {
		await api('get', `/projects/${MISSING_ID}`, 'admin').expect(404);
	});

	test('an administrator personal list stays limited to memberships', async () => {
		const result = await api('get', '/projects', 'admin').expect(200);
		expect(result.body).toEqual([]);
	});
});

describe('contract 38 list members', () => {
	test('returns each member with a project role', async () => {
		const result = await api('get', `/projects/${projectId}/members`, 'member').expect(200);
		const roles = Object.fromEntries(
			result.body.map((user: { email: string; projectRole: ProjectRole }) => [
				user.email,
				user.projectRole,
			]),
		);
		expect(roles).toEqual({
			[accounts.owner.email]: ProjectRole.OWNER,
			[accounts.manager.email]: ProjectRole.MANAGER,
			[accounts.member.email]: ProjectRole.MEMBER,
		});
	});

	test('never returns a password hash', async () => {
		const result = await api('get', `/projects/${projectId}/members`, 'owner').expect(200);
		expect(JSON.stringify(result.body)).not.toContain('passwordHash');
	});
});

describe('contracts 15 and 19 add a member', () => {
	const roleOf = async (userId: string): Promise<ProjectRole | undefined> =>
		(await database.getRepository(ProjectMember).findOneBy({ projectId, userId }))?.role;

	test.each<ActorName>(['owner', 'manager', 'member', 'stranger'])(
		'%s gets 403 and adds nobody',
		async (actor) => {
			await api('post', `/projects/${projectId}/members`, actor)
				.send({ userId: accounts.stranger.id })
				.expect(403);
			expect(await roleOf(accounts.stranger.id)).toBeUndefined();
		},
	);

	test('an administrator outside the project can add a member', async () => {
		await api('post', `/projects/${projectId}/members`, 'admin')
			.send({ userId: accounts.stranger.id, role: ProjectRole.MANAGER })
			.expect(201);
		expect(await roleOf(accounts.stranger.id)).toBe(ProjectRole.MANAGER);
	});

	test('a missing project is 404 before any permission answer', async () => {
		await api('post', `/projects/${MISSING_ID}/members`, 'owner')
			.send({ userId: accounts.stranger.id })
			.expect(404);
	});

	test('defaults to the Member role', async () => {
		await api('post', `/projects/${projectId}/members`, 'admin')
			.send({ userId: accounts.stranger.id })
			.expect(201);
		expect(await roleOf(accounts.stranger.id)).toBe(ProjectRole.MEMBER);
	});

	test('no longer accepts an email, so it cannot reveal which ones are registered', async () => {
		for (const email of [accounts.stranger.email, 'nobody@example.com'])
			await api('post', `/projects/${projectId}/members`, 'admin').send({ email }).expect(400);
	});

	test('rejects a request with neither identifier', async () => {
		await api('post', `/projects/${projectId}/members`, 'admin').send({}).expect(400);
	});

	test('rejects assigning the Owner role', async () => {
		await api('post', `/projects/${projectId}/members`, 'admin')
			.send({ userId: accounts.stranger.id, role: ProjectRole.OWNER })
			.expect(400);
	});

	test('repeating an assignment keeps the existing role', async () => {
		await api('post', `/projects/${projectId}/members`, 'admin')
			.send({ userId: accounts.manager.id, role: ProjectRole.MEMBER })
			.expect(201);
		expect(await roleOf(accounts.manager.id)).toBe(ProjectRole.MANAGER);
	});
});

describe('contract 40 change a member role', () => {
	const path = (userId: string): string => `/projects/${projectId}/members/${userId}`;

	test('returns the updated safe profile', async () => {
		const result = await api('patch', path(accounts.member.id), 'manager')
			.send({ role: ProjectRole.MANAGER })
			.expect(200);
		expect(result.body).toMatchObject({
			id: accounts.member.id,
			projectRole: ProjectRole.MANAGER,
		});
	});

	test('applies at once without a new token', async () => {
		await api('patch', path(accounts.member.id), 'owner')
			.send({ role: ProjectRole.MANAGER })
			.expect(200);
		await api('post', `/projects/${projectId}/tasks`, 'member').send({ title: 'Now' }).expect(201);
	});

	test('cannot change the Owner', async () => {
		await api('patch', path(accounts.owner.id), 'manager')
			.send({ role: ProjectRole.MEMBER })
			.expect(400);
	});

	test('cannot grant the Owner role', async () => {
		await api('patch', path(accounts.member.id), 'owner')
			.send({ role: ProjectRole.OWNER })
			.expect(400);
	});

	test('returns 404 for someone outside the project', async () => {
		await api('patch', path(accounts.stranger.id), 'owner')
			.send({ role: ProjectRole.MANAGER })
			.expect(404);
	});
});

describe('membership invariants in the database', () => {
	test('rejects a second Owner', async () => {
		await expect(
			database.query(`UPDATE project_members SET role='OWNER' WHERE project_id=$1 AND user_id=$2`, [
				projectId,
				accounts.member.id,
			]),
		).rejects.toMatchObject({ code: '23505' });
	});

	test('rejects an unknown role', async () => {
		await expect(
			database.query(`UPDATE project_members SET role='ADMIN' WHERE project_id=$1 AND user_id=$2`, [
				projectId,
				accounts.member.id,
			]),
		).rejects.toMatchObject({ code: '23514' });
	});
});
