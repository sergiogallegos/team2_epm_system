import 'reflect-metadata';
import { INestApplication } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { databaseOptions } from '../db/database.config';
import { AppModule } from '../src/app.module';
import { ProjectRole, ProjectStatus } from '../src/common/types';
import { configureApp } from '../src/configure-app';
import { ProjectInvitation } from '../src/invitations/invitation.entity';
import { Project, ProjectMember } from '../src/projects/project.entity';
import { TaskStatusDefinition } from '../src/projects/task-status.entity';
import { Task } from '../src/tasks/task.entity';
import { User } from '../src/users/user.entity';

interface Account {
	id: string;
	email: string;
	token: string;
}

type ActorName = 'owner' | 'manager' | 'member' | 'admin' | 'stranger' | 'invitee';
type Method = 'get' | 'post' | 'patch' | 'delete';

const PASSWORD = 'Test-password-123';
const MISSING_ID = '00000000-0000-4000-8000-000000000000';

let app: INestApplication;
let database: DataSource;
let accounts: Record<ActorName, Account>;
let fixtureUsers: User[];
let projectId: string;
let taskId: string;
let memberTaskId: string;

async function createAccount(email: string, isAdmin = false): Promise<Account> {
	const response = await request(app.getHttpServer())
		.post('/auth/register')
		.send({ email, firstName: 'Name of', lastName: email.split('@')[0], password: PASSWORD })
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

const complete = (): request.Test =>
	api('patch', `/projects/${projectId}`).send({ status: ProjectStatus.COMPLETED }).expect(200);

const roleOf = async (userId: string): Promise<ProjectRole | undefined> =>
	(await database.getRepository(ProjectMember).findOneBy({ projectId, userId }))?.role;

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
		admin: await createAccount('admin@example.com', true),
		stranger: await createAccount('stranger@example.com'),
		invitee: await createAccount('invitee@example.com'),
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
		.send({ title: 'Open task' })
		.expect(201);
	taskId = task.body.id as string;
	const memberTask = await api('post', `/projects/${projectId}/tasks`)
		.send({ title: 'Member task', assigneeId: accounts.member.id })
		.expect(201);
	memberTaskId = memberTask.body.id as string;
});

afterAll(async () => {
	if (app) await app.close();
});

describe('contract 62 leave a project', () => {
	test.each<ActorName>(['manager', 'member'])('%s can leave', async (actor) => {
		await api('post', `/projects/${projectId}/leave`, actor).expect(204);
		expect(await roleOf(accounts[actor].id)).toBeUndefined();
		await api('get', `/projects/${projectId}`, actor).expect(403);
	});

	test('unassigns only their tasks and keeps the tasks', async () => {
		await api('post', `/projects/${projectId}/leave`, 'member').expect(204);
		const stored = await database.getRepository(Task).findOneByOrFail({ id: memberTaskId });
		expect(stored.assigneeId).toBeNull();
	});

	test('the Owner cannot leave, and stays the Owner', async () => {
		const result = await api('post', `/projects/${projectId}/leave`).expect(400);
		expect(result.body.message).toBe("Owners can't leave. Transfer ownership first.");
		expect(await roleOf(accounts.owner.id)).toBe(ProjectRole.OWNER);
	});

	test('the old Owner can leave after transferring', async () => {
		await api('post', `/projects/${projectId}/transfer`)
			.send({ userId: accounts.member.id })
			.expect(204);
		await api('post', `/projects/${projectId}/leave`).expect(204);
		expect(await roleOf(accounts.member.id)).toBe(ProjectRole.OWNER);
	});

	test.each<ActorName>(['stranger', 'admin'])('%s outside the project gets 404', async (actor) => {
		await api('post', `/projects/${projectId}/leave`, actor).expect(404);
	});

	test('a missing project is 404', async () => {
		await api('post', `/projects/${MISSING_ID}/leave`).expect(404);
	});
});

describe('contract 57 removing yourself', () => {
	test('a Manager cannot remove themselves outside Leave', async () => {
		const path = `/projects/${projectId}/members/${accounts.manager.id}`;
		const result = await api('delete', path, 'manager').expect(400);
		expect(result.body.message).toBe('Use Leave project to remove yourself.');
		expect(await roleOf(accounts.manager.id)).toBe(ProjectRole.MANAGER);
	});

	test('an administrator who is a member cannot either', async () => {
		await api('post', `/projects/${projectId}/members`, 'admin')
			.send({ userId: accounts.admin.id })
			.expect(201);
		await api('delete', `/projects/${projectId}/members/${accounts.admin.id}`, 'admin').expect(400);
	});

	test('a Manager can still remove someone else', async () => {
		await api('delete', `/projects/${projectId}/members/${accounts.member.id}`, 'manager').expect(
			204,
		);
	});
});

describe('decision 14 a Completed project is read-only', () => {
	const invite = async (): Promise<request.Response> =>
		api('post', `/projects/${projectId}/invitations`)
			.send({ email: accounts.invitee.email, role: ProjectRole.MEMBER })
			.expect(201);

	const WRITES: [string, () => request.Test][] = [
		['editing the project', () => api('patch', `/projects/${projectId}`).send({ name: 'New' })],
		[
			'reopening with another change',
			() => api('patch', `/projects/${projectId}`).send({ status: 'ACTIVE', name: 'New' }),
		],
		[
			'changing the bar color',
			() => api('patch', `/projects/${projectId}`).send({ progressColor: '#00733A' }),
		],
		['creating a task', () => api('post', `/projects/${projectId}/tasks`).send({ title: 'New' })],
		['editing a task', () => api('patch', `/tasks/${taskId}`).send({ title: 'New' })],
		['moving a task', () => api('patch', `/tasks/${taskId}/status`).send({ status: 'DONE' })],
		[
			'assigning a task',
			() => api('patch', `/tasks/${taskId}/assignee`).send({ userId: accounts.member.id }),
		],
		[
			'setting a due date',
			() => api('patch', `/tasks/${taskId}/due-date`).send({ dueDate: '2026-12-01' }),
		],
		['cancelling a task', () => api('post', `/tasks/${taskId}/cancel`)],
		['deleting a task', () => api('delete', `/tasks/${taskId}`)],
		[
			'creating a status',
			() =>
				api('post', `/projects/${projectId}/task-statuses`).send({
					name: 'New',
					category: 'TODO',
					color: '#7A8794',
				}),
		],
		[
			'inviting someone',
			() =>
				api('post', `/projects/${projectId}/invitations`).send({
					email: 'new@example.com',
					role: ProjectRole.MEMBER,
				}),
		],
		[
			'changing a role',
			() =>
				api('patch', `/projects/${projectId}/members/${accounts.member.id}`).send({
					role: ProjectRole.MANAGER,
				}),
		],
		[
			'removing a member',
			() => api('delete', `/projects/${projectId}/members/${accounts.member.id}`),
		],
		[
			'adding a member as an administrator',
			() =>
				api('post', `/projects/${projectId}/members`, 'admin').send({
					userId: accounts.stranger.id,
				}),
		],
		['leaving', () => api('post', `/projects/${projectId}/leave`, 'member')],
		[
			'transferring ownership',
			() => api('post', `/projects/${projectId}/transfer`).send({ userId: accounts.member.id }),
		],
		['deleting the project', () => api('delete', `/projects/${projectId}`)],
		[
			'an administrator editing a task',
			() => api('patch', `/tasks/${taskId}`, 'admin').send({ title: 'New' }),
		],
		[
			'a Member updating their own task',
			() => api('patch', `/tasks/${memberTaskId}`, 'member').send({ progress: 50 }),
		],
	];

	test.each(WRITES)('%s returns 409', async (_name, write) => {
		await complete();
		const result = await write().expect(409);
		expect(result.body.message).toContain('completed and read-only');
	});

	test('a rejected write changes nothing', async () => {
		await complete();
		await api('patch', `/tasks/${taskId}`).send({ title: 'New' }).expect(409);
		await api('post', `/projects/${projectId}/tasks`).send({ title: 'New' }).expect(409);
		await api('post', `/projects/${projectId}/leave`, 'member').expect(409);
		const tasks = await database.getRepository(Task).findBy({ projectId });
		expect(tasks.map((task) => task.title).sort()).toEqual(['Member task', 'Open task']);
		expect(await roleOf(accounts.member.id)).toBe(ProjectRole.MEMBER);
	});

	test('a status cannot be edited, moved, or deleted', async () => {
		const [status] = await database.getRepository(TaskStatusDefinition).findBy({ projectId });
		await complete();
		await api('patch', `/task-statuses/${status.id}`).send({ name: 'New' }).expect(409);
		await api('patch', `/task-statuses/${status.id}/position`)
			.send({ direction: 'down' })
			.expect(409);
		await api('delete', `/task-statuses/${status.id}`).expect(409);
	});

	test('a cancelled task cannot be restored', async () => {
		await api('post', `/tasks/${taskId}/cancel`).expect(200);
		await complete();
		await api('post', `/tasks/${taskId}/restore`).expect(409);
	});

	test('invitations cannot be regenerated, cancelled, or accepted, and links survive', async () => {
		const { body } = await invite();
		await complete();
		const path = `/projects/${projectId}/invitations/${body.id}`;
		await api('post', `${path}/regenerate`).expect(409);
		await api('post', `${path}/cancel`).expect(409);
		await api('post', `/invitations/${body.token}/accept`, 'invitee').expect(409);
		expect(await roleOf(accounts.invitee.id)).toBeUndefined();

		await api('patch', `/projects/${projectId}`).send({ status: 'ACTIVE' }).expect(200);
		await api('post', `/invitations/${body.token}/accept`, 'invitee').expect(200);
	});

	test('permission answers come first: a stranger still gets 403', async () => {
		await complete();
		await api('patch', `/tasks/${taskId}`, 'stranger').send({ title: 'New' }).expect(403);
		await api('patch', `/projects/${projectId}`, 'member').send({ status: 'ACTIVE' }).expect(403);
	});

	test('reads still work', async () => {
		await invite();
		await complete();
		await api('get', `/projects/${projectId}`, 'member').expect(200);
		await api('get', `/projects/${projectId}/tasks`, 'member').expect(200);
		await api('get', `/projects/${projectId}/members`, 'member').expect(200);
		await api('get', `/projects/${projectId}/metrics`, 'member').expect(200);
		await api('get', `/projects/${projectId}/task-statuses`, 'member').expect(200);
		await api('get', `/projects/${projectId}/invitations`).expect(200);
	});

	test.each<ActorName>(['owner', 'manager', 'admin'])(
		'%s can reopen, and writes work again',
		async (actor) => {
			await complete();
			await api('patch', `/projects/${projectId}`, actor).send({ status: 'ACTIVE' }).expect(200);
			await api('patch', `/tasks/${taskId}`).send({ title: 'New' }).expect(200);
		},
	);

	test('account changes are not project writes', async () => {
		await complete();
		await api('patch', '/users/me', 'member').send({ firstName: 'Renamed' }).expect(200);
	});
});

describe('decision 14 completing a project while a task write is in flight', () => {
	const WRITES: [string, () => request.Test, Partial<Task>][] = [
		[
			'assigning',
			() => api('patch', `/tasks/${taskId}/assignee`).send({ userId: accounts.member.id }),
			{ assigneeId: null },
		],
		[
			'setting a due date',
			() => api('patch', `/tasks/${taskId}/due-date`).send({ dueDate: '2026-12-01' }),
			{ dueDate: null },
		],
	];

	test.each(WRITES)(
		'%s waits for the completion, then is refused',
		async (_name, write, before) => {
			const completion = database.createQueryRunner();
			await completion.connect();
			await completion.startTransaction();

			try {
				await completion.query(`UPDATE projects SET status = 'COMPLETED' WHERE id = $1`, [
					projectId,
				]);
				let isSettled = false;
				const pending = write().then((response) => {
					isSettled = true;

					return response;
				});
				await new Promise((resolve) => setTimeout(resolve, 400));
				expect(isSettled).toBe(false);
				await completion.commitTransaction();
				expect((await pending).status).toBe(409);
			} finally {
				if (completion.isTransactionActive) await completion.rollbackTransaction();
				await completion.release();
			}

			expect(await database.getRepository(Task).findOneByOrFail({ id: taskId })).toMatchObject(
				before,
			);
		},
	);

	test.each(WRITES)('%s still works if the completion is rolled back', async (_name, write) => {
		const completion = database.createQueryRunner();
		await completion.connect();
		await completion.startTransaction();
		await completion.query(`UPDATE projects SET status = 'COMPLETED' WHERE id = $1`, [projectId]);
		const pending = write().then((response) => response);
		await new Promise((resolve) => setTimeout(resolve, 200));
		await completion.rollbackTransaction();
		await completion.release();
		expect((await pending).status).toBe(200);
	});
});

describe('contract 58 transfer ownership', () => {
	const transfer = (actor: ActorName, userId = accounts.member.id): request.Test =>
		api('post', `/projects/${projectId}/transfer`, actor).send({ userId });

	test('swaps the roles and keeps exactly one Owner', async () => {
		await transfer('owner').expect(204);
		expect(await roleOf(accounts.member.id)).toBe(ProjectRole.OWNER);
		expect(await roleOf(accounts.owner.id)).toBe(ProjectRole.MANAGER);
		const owners = await database
			.getRepository(ProjectMember)
			.countBy({ projectId, role: ProjectRole.OWNER });
		expect(owners).toBe(1);
	});

	test('the old Owner cannot transfer it back', async () => {
		await transfer('owner').expect(204);
		await transfer('owner', accounts.owner.id).expect(403);
		await transfer('member', accounts.owner.id).expect(204);
	});

	test.each<[ActorName, number]>([
		['admin', 204],
		['manager', 403],
		['member', 403],
		['stranger', 403],
	])('%s transferring gets %i', async (actor, status) => {
		await transfer(actor).expect(status);
	});

	test('the new Owner must be a current member', async () => {
		await transfer('owner', accounts.stranger.id).expect(404);
		expect(await roleOf(accounts.owner.id)).toBe(ProjectRole.OWNER);
	});

	test('rejects transferring to the current Owner', async () => {
		await transfer('owner', accounts.owner.id).expect(400);
	});
});

describe('contract 59 delete a project', () => {
	test.each<[ActorName, number]>([
		['manager', 403],
		['member', 403],
		['stranger', 403],
	])('%s deleting gets %i and nothing is lost', async (actor, status) => {
		await api('delete', `/projects/${projectId}`, actor).expect(status);
		expect(await database.getRepository(Project).existsBy({ id: projectId })).toBe(true);
	});

	test.each<ActorName>(['owner', 'admin'])('%s removes all project data', async (actor) => {
		await api('post', `/projects/${projectId}/invitations`)
			.send({ email: 'new@example.com', role: ProjectRole.MEMBER })
			.expect(201);
		await api('delete', `/projects/${projectId}`, actor).expect(204);
		expect(await database.getRepository(Project).existsBy({ id: projectId })).toBe(false);
		expect(await database.getRepository(Task).countBy({ projectId })).toBe(0);
		expect(await database.getRepository(ProjectMember).countBy({ projectId })).toBe(0);
		expect(await database.getRepository(TaskStatusDefinition).countBy({ projectId })).toBe(0);
		expect(await database.getRepository(ProjectInvitation).countBy({ projectId })).toBe(0);
	});

	test('a missing project is 404', async () => {
		await api('delete', `/projects/${MISSING_ID}`).expect(404);
	});
});

describe('project details', () => {
	test('a due date can be cleared', async () => {
		await api('patch', `/projects/${projectId}`).send({ dueDate: '2026-12-01' }).expect(200);
		const result = await api('patch', `/projects/${projectId}`).send({ dueDate: null }).expect(200);
		expect(result.body.dueDate).toBeNull();
	});

	test('only the listed bar colors are accepted, and null clears the choice', async () => {
		await api('patch', `/projects/${projectId}`).send({ progressColor: '#123456' }).expect(400);
		await api('patch', `/projects/${projectId}`).send({ progressColor: '#00733A' }).expect(200);
		const read = await api('get', `/projects/${projectId}`, 'member').expect(200);
		expect(read.body.progressColor).toBe('#00733A');
		await api('patch', `/projects/${projectId}`).send({ progressColor: null }).expect(200);
	});
});

describe('contract 60 change password', () => {
	const login = (password: string): request.Test =>
		request(app.getHttpServer())
			.post('/auth/login')
			.send({ email: accounts.member.email, password });

	test('needs the current password', async () => {
		await api('post', '/auth/change-password', 'member')
			.send({ currentPassword: 'wrong-password', newPassword: 'Brand-new-pass-1' })
			.expect(400);
		await login(PASSWORD).expect(200);
	});

	test('replaces the password and returns no hash', async () => {
		const result = await api('post', '/auth/change-password', 'member')
			.send({ currentPassword: PASSWORD, newPassword: 'Brand-new-pass-1' })
			.expect(204);
		expect(result.body).toEqual({});
		await login('Brand-new-pass-1').expect(200);
		await login(PASSWORD).expect(401);
	});

	test('enforces the minimum length', async () => {
		await api('post', '/auth/change-password', 'member')
			.send({ currentPassword: PASSWORD, newPassword: 'short' })
			.expect(400);
	});

	test('requires signing in', async () => {
		await request(app.getHttpServer())
			.post('/auth/change-password')
			.send({ currentPassword: PASSWORD, newPassword: 'Brand-new-pass-1' })
			.expect(401);
	});
});

describe('contract 61 update profile', () => {
	test('changes only the signed-in user and returns no hash', async () => {
		const result = await api('patch', '/users/me', 'member')
			.send({ firstName: '  Marco ', lastName: ' Gutiérrez  ' })
			.expect(200);
		expect(result.body).toMatchObject({
			firstName: 'Marco',
			lastName: 'Gutiérrez',
			fullName: 'Marco Gutiérrez',
		});
		expect(result.body.passwordHash).toBeUndefined();
		const other = await database.getRepository(User).findOneByOrFail({ id: accounts.owner.id });
		expect(other).toMatchObject({ firstName: 'Name of', lastName: 'owner' });
	});

	test.each([{ email: 'new@example.com' }, { isAdmin: true }, { id: MISSING_ID }])(
		'rejects other fields: %j',
		async (body) => {
			await api('patch', '/users/me', 'member').send(body).expect(400);
		},
	);

	test.each([
		{ firstName: '   ' },
		{ lastName: '' },
		{ lastName: null },
		{ firstName: 'x'.repeat(61) },
		{ fullName: 'Marco G' },
	])('rejects %j', async (body) => {
		await api('patch', '/users/me', 'member').send(body).expect(400);
	});

	test('the account screen reads its own details', async () => {
		const result = await api('get', '/auth/me', 'member').expect(200);
		expect(result.body.showEmail).toBe(true);
		expect(result.body.createdAt).toBeTruthy();
		expect(result.body).toMatchObject({
			firstName: 'Name of',
			lastName: 'member',
			fullName: 'Name of member',
		});
	});
});

describe('decision 45 theme preference', () => {
	test('starts on White and saves a new theme to the account', async () => {
		expect((await api('get', '/auth/me', 'member').expect(200)).body.theme).toBe('WHITE');
		await api('patch', '/users/me', 'member').send({ theme: 'DEEP_FOCUS' }).expect(200);
		expect((await api('get', '/auth/me', 'member').expect(200)).body.theme).toBe('DEEP_FOCUS');
		expect((await api('get', '/auth/me', 'owner').expect(200)).body.theme).toBe('WHITE');
	});

	test.each(['dark', 'BLUE', null, 7])('rejects %j', async (theme) => {
		await api('patch', '/users/me', 'member').send({ theme }).expect(400);
	});

	test('works on a Completed project too, because it is an account change', async () => {
		await complete();
		await api('patch', '/users/me', 'member').send({ theme: 'DARK' }).expect(200);
	});
});

describe('privacy: hiding your email', () => {
	const emailSeenBy = async (actor: ActorName): Promise<string | null> => {
		const { body } = await api('get', `/projects/${projectId}/members`, actor).expect(200);

		return (body as { id: string; email: string | null }[]).find(
			(member) => member.id === accounts.manager.id,
		)!.email;
	};

	beforeEach(async () => {
		await api('patch', '/users/me', 'manager').send({ showEmail: false }).expect(200);
	});

	test('a Member sees only the name', async () => {
		expect(await emailSeenBy('member')).toBeNull();
	});

	test.each<ActorName>(['owner', 'manager', 'admin'])('%s still sees it', async (actor) => {
		expect(await emailSeenBy(actor)).toBe(accounts.manager.email);
	});

	test('turning it back on shows it again', async () => {
		await api('patch', '/users/me', 'manager').send({ showEmail: true }).expect(200);
		expect(await emailSeenBy('member')).toBe(accounts.manager.email);
	});

	test('rejects a value that is not a boolean', async () => {
		await api('patch', '/users/me', 'manager').send({ showEmail: 'no' }).expect(400);
	});
});

describe('decision 38 registering a taken email', () => {
	test('reports it, as an accepted risk, without creating an account', async () => {
		await request(app.getHttpServer())
			.post('/auth/register')
			.send({
				email: accounts.member.email,
				firstName: 'Copy',
				lastName: 'Cat',
				password: PASSWORD,
			})
			.expect(409);
		expect(await database.getRepository(User).countBy({ email: accounts.member.email })).toBe(1);
	});
});
