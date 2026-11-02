import 'reflect-metadata';
import { INestApplication } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { databaseOptions } from '../db/database.config';
import { AppModule } from '../src/app.module';
import { ProjectRole, Role } from '../src/common/types';
import { configureApp } from '../src/configure-app';
import { InvitationStatus, ProjectInvitation } from '../src/invitations/invitation.entity';
import { CLOCK } from '../src/projects/metrics.service';
import { ProjectMember } from '../src/projects/project.entity';
import { Task } from '../src/tasks/task.entity';
import { User } from '../src/users/user.entity';

interface Account {
	id: string;
	email: string;
	token: string;
}

type ActorName = 'owner' | 'manager' | 'member' | 'admin' | 'stranger' | 'invitee';

const PASSWORD = 'Test-password-123';
const MINUTE = 60_000;
const DAY = 86_400_000;
const INVITEE = 'invitee@example.com';
const MISSING_ID = '00000000-0000-4000-8000-000000000000';

let app: INestApplication;
let database: DataSource;
let accounts: Record<ActorName, Account>;
let fixtureUsers: User[];
let projectId: string;
let now: number;

async function createAccount(email: string, role: Role): Promise<Account> {
	const response = await request(app.getHttpServer())
		.post('/auth/register')
		.send({ email, fullName: `Name of ${email.split('@')[0]}`, password: PASSWORD })
		.expect(201);
	const id = response.body.id as string;
	// Test fixture only: public HTTP registration must never set a privileged role.
	await database.getRepository(User).update(id, { role });
	const login = await request(app.getHttpServer())
		.post('/auth/login')
		.send({ email, password: PASSWORD })
		.expect(200);

	return { id, email, token: login.body.accessToken as string };
}

function api(method: 'get' | 'post' | 'delete', path: string, actor: ActorName): request.Test {
	return request(app.getHttpServer())[method](path).auth(accounts[actor].token, { type: 'bearer' });
}

async function invite(email = INVITEE, role = ProjectRole.MEMBER): Promise<request.Response> {
	return api('post', `/projects/${projectId}/invitations`, 'owner')
		.send({ email, role })
		.expect(201);
}

const invitationPath = (id: string, action: string): string =>
	`/projects/${projectId}/invitations/${id}/${action}`;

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

	const module = await Test.createTestingModule({ imports: [AppModule] })
		.overrideProvider(CLOCK)
		.useValue(() => new Date(now))
		.compile();
	app = module.createNestApplication();
	app.useLogger(false);
	configureApp(app);
	await app.init();
	database = app.get(DataSource);
	await database.query('TRUNCATE TABLE tasks, project_members, projects, users CASCADE');
	accounts = {
		owner: await createAccount('owner@example.com', Role.TEAM_MEMBER),
		manager: await createAccount('manager@example.com', Role.TEAM_MEMBER),
		member: await createAccount('member@example.com', Role.TEAM_MEMBER),
		admin: await createAccount('admin@example.com', Role.ADMIN),
		stranger: await createAccount('stranger@example.com', Role.PROJECT_MANAGER),
		invitee: await createAccount(INVITEE, Role.TEAM_MEMBER),
	};
	fixtureUsers = await database
		.getRepository(User)
		.createQueryBuilder('user')
		.addSelect('user.passwordHash')
		.getMany();
});

beforeEach(async () => {
	now = Date.UTC(2026, 10, 2, 12);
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
});

afterAll(async () => {
	if (app) await app.close();
});

describe('contract 52 create invitation', () => {
	test.each<[ActorName, number]>([
		['owner', 201],
		['manager', 201],
		['admin', 201],
		['member', 403],
		['stranger', 403],
	])('%s creating an invitation gets %i', async (actor, status) => {
		await api('post', `/projects/${projectId}/invitations`, actor)
			.send({ email: 'new@example.com', role: ProjectRole.MEMBER })
			.expect(status);
	});

	test('returns the token once and stores only its hash', async () => {
		const { body } = await invite(' NEW@Example.com ');
		const stored = await database
			.getRepository(ProjectInvitation)
			.findOneByOrFail({ id: body.id as string });
		expect(body.email).toBe('new@example.com');
		expect(body.tokenHash).toBeUndefined();
		expect(stored.tokenHash).toMatch(/^[0-9a-f]{64}$/);
		expect(stored.tokenHash).not.toContain(body.token);
		expect(stored.expiresAt.getTime()).toBe(now + 7 * DAY);
	});

	test('invites an unregistered and a registered email alike', async () => {
		const { body: unknown } = await invite('nobody@example.com');
		const { body: known } = await invite(accounts.stranger.email);
		expect(Object.keys(known).sort()).toEqual(Object.keys(unknown).sort());
	});

	test('rejects an existing member', async () => {
		const result = await api('post', `/projects/${projectId}/invitations`, 'owner')
			.send({ email: accounts.member.email, role: ProjectRole.MEMBER })
			.expect(409);
		expect(result.body.message).toBe('This person is already a member of the project.');
	});

	test('rejects a second pending invitation for the same email', async () => {
		await invite();
		const result = await api('post', `/projects/${projectId}/invitations`, 'owner')
			.send({ email: INVITEE, role: ProjectRole.MANAGER })
			.expect(409);
		expect(result.body.message).toBe(
			'An invitation is already pending for this email. Use the Invitations table.',
		);
	});

	test('rejects a malformed email with the specified message', async () => {
		const result = await api('post', `/projects/${projectId}/invitations`, 'owner')
			.send({ email: 'nope', role: ProjectRole.MEMBER })
			.expect(400);
		expect(result.body.message).toContain('Enter a valid email address, like name@example.com.');
	});

	test('cannot invite an Owner', async () => {
		await api('post', `/projects/${projectId}/invitations`, 'owner')
			.send({ email: INVITEE, role: ProjectRole.OWNER })
			.expect(400);
	});

	test('a cancelled email can be invited again, leaving one row', async () => {
		const { body } = await invite();
		await api('post', invitationPath(body.id as string, 'cancel'), 'owner').expect(200);
		await invite();
		const list = await api('get', `/projects/${projectId}/invitations`, 'owner').expect(200);
		expect(list.body).toHaveLength(1);
		expect(list.body[0].status).toBe(InvitationStatus.PENDING);
	});
});

describe('listing invitations', () => {
	test.each<[ActorName, number]>([
		['manager', 200],
		['admin', 200],
		['member', 403],
		['stranger', 403],
	])('%s listing invitations gets %i', async (actor, status) => {
		await api('get', `/projects/${projectId}/invitations`, actor).expect(status);
	});

	test('never exposes a token or its hash', async () => {
		await invite();
		const { body } = await api('get', `/projects/${projectId}/invitations`, 'owner').expect(200);
		expect(body[0].token).toBeUndefined();
		expect(body[0].tokenHash).toBeUndefined();
	});

	test('leaves out accepted invitations', async () => {
		const { body } = await invite();
		await api('post', `/invitations/${body.token}/accept`, 'invitee').expect(200);
		const list = await api('get', `/projects/${projectId}/invitations`, 'owner').expect(200);
		expect(list.body).toEqual([]);
	});
});

describe('contract 53 regenerate', () => {
	test('enforces the 60-second cooldown', async () => {
		const { body } = await invite();
		now += 59_000;
		await api('post', invitationPath(body.id as string, 'regenerate'), 'owner').expect(429);
		now += 1_000;
		await api('post', invitationPath(body.id as string, 'regenerate'), 'owner').expect(200);
	});

	test('the old link stops working, the new one works, and the expiry renews', async () => {
		const { body } = await invite();
		now += 6 * DAY;
		const renewed = await api(
			'post',
			invitationPath(body.id as string, 'regenerate'),
			'owner',
		).expect(200);
		expect(new Date(renewed.body.expiresAt as string).getTime()).toBe(now + 7 * DAY);
		await request(app.getHttpServer()).get(`/invitations/${body.token}`).expect(404);
		await request(app.getHttpServer()).get(`/invitations/${renewed.body.token}`).expect(200);
	});

	test('a Member cannot regenerate', async () => {
		const { body } = await invite();
		now += MINUTE;
		await api('post', invitationPath(body.id as string, 'regenerate'), 'member').expect(403);
	});

	test('a cancelled invitation cannot be regenerated', async () => {
		const { body } = await invite();
		await api('post', invitationPath(body.id as string, 'cancel'), 'owner').expect(200);
		now += MINUTE;
		await api('post', invitationPath(body.id as string, 'regenerate'), 'owner').expect(409);
	});
});

describe('contract 54 cancel', () => {
	test('stops the link', async () => {
		const { body } = await invite();
		await api('post', invitationPath(body.id as string, 'cancel'), 'manager').expect(200);
		await request(app.getHttpServer()).get(`/invitations/${body.token}`).expect(404);
		await api('post', `/invitations/${body.token}/accept`, 'invitee').expect(404);
	});

	test('a Member cannot cancel', async () => {
		const { body } = await invite();
		await api('post', invitationPath(body.id as string, 'cancel'), 'member').expect(403);
	});

	test('cannot reach an invitation through another project', async () => {
		const { body } = await invite();
		const other = await api('post', '/projects', 'stranger').send({ name: 'Other' }).expect(201);
		await api(
			'post',
			`/projects/${other.body.id}/invitations/${body.id}/cancel`,
			'stranger',
		).expect(404);
	});

	test('reports a missing invitation as 404', async () => {
		await api('post', invitationPath(MISSING_ID, 'cancel'), 'owner').expect(404);
	});
});

describe('contract 55 read by token', () => {
	test('is public and shows the project, inviter, role, and email', async () => {
		const { body } = await invite(INVITEE, ProjectRole.MANAGER);
		const result = await request(app.getHttpServer()).get(`/invitations/${body.token}`).expect(200);
		expect(result.body).toMatchObject({
			email: INVITEE,
			role: ProjectRole.MANAGER,
			projectName: 'Bridge',
			inviterName: 'Name of owner',
		});
	});

	test('does not reveal whether the email has an account', async () => {
		const registered = await invite(accounts.stranger.email);
		const unregistered = await invite('nobody@example.com');
		const read = async (token: unknown): Promise<string[]> =>
			Object.keys(
				(
					await request(app.getHttpServer())
						.get(`/invitations/${String(token)}`)
						.expect(200)
				).body,
			);
		expect(await read(registered.body.token)).toEqual(await read(unregistered.body.token));
	});

	test('expired, unknown, and accepted links all fail the same way', async () => {
		const expired = await invite('late@example.com');
		const used = await invite();
		await api('post', `/invitations/${used.body.token}/accept`, 'invitee').expect(200);
		now += 7 * DAY;
		const answers = await Promise.all(
			[expired.body.token, used.body.token, 'not-a-real-token'].map((token) =>
				request(app.getHttpServer())
					.get(`/invitations/${String(token)}`)
					.expect(404),
			),
		);
		expect(new Set(answers.map((answer) => answer.body.message)).size).toBe(1);
	});
});

describe('contract 56 accept', () => {
	test('joins with the invited role and shows it', async () => {
		const { body } = await invite(INVITEE, ProjectRole.MANAGER);
		const result = await api('post', `/invitations/${body.token}/accept`, 'invitee').expect(200);
		expect(result.body).toEqual({
			projectId,
			projectName: 'Bridge',
			role: ProjectRole.MANAGER,
		});
		const membership = await database
			.getRepository(ProjectMember)
			.findOneByOrFail({ projectId, userId: accounts.invitee.id });
		expect(membership.role).toBe(ProjectRole.MANAGER);
	});

	test('requires signing in', async () => {
		const { body } = await invite();
		await request(app.getHttpServer()).post(`/invitations/${body.token}/accept`).expect(401);
	});

	test('refuses another account, even an administrator, and adds nobody', async () => {
		const { body } = await invite();
		await api('post', `/invitations/${body.token}/accept`, 'stranger').expect(403);
		await api('post', `/invitations/${body.token}/accept`, 'admin').expect(403);
		expect(await database.getRepository(ProjectMember).countBy({ projectId })).toBe(3);
	});

	test('a link works only once', async () => {
		const { body } = await invite();
		await api('post', `/invitations/${body.token}/accept`, 'invitee').expect(200);
		await api('post', `/invitations/${body.token}/accept`, 'invitee').expect(404);
	});

	test('refuses an expired link', async () => {
		const { body } = await invite();
		now += 7 * DAY;
		await api('post', `/invitations/${body.token}/accept`, 'invitee').expect(404);
	});

	test('someone who joined another way keeps their role', async () => {
		const { body } = await invite(INVITEE, ProjectRole.MANAGER);
		await api('post', `/projects/${projectId}/members`, 'admin')
			.send({ userId: accounts.invitee.id, role: ProjectRole.MEMBER })
			.expect(201);
		const result = await api('post', `/invitations/${body.token}/accept`, 'invitee').expect(200);
		expect(result.body.role).toBe(ProjectRole.MEMBER);
	});

	test('a new account with the invited email can join', async () => {
		const email = 'brand-new@example.com';
		const { body } = await invite(email);
		const account = await request(app.getHttpServer())
			.post('/auth/register')
			.send({ email, fullName: 'Brand New', password: PASSWORD })
			.expect(201);
		const login = await request(app.getHttpServer())
			.post('/auth/login')
			.send({ email, password: PASSWORD })
			.expect(200);
		await request(app.getHttpServer())
			.post(`/invitations/${body.token}/accept`)
			.auth(login.body.accessToken as string, { type: 'bearer' })
			.expect(200);
		expect(
			await database
				.getRepository(ProjectMember)
				.existsBy({ projectId, userId: account.body.id as string }),
		).toBe(true);
	});
});

describe('contract 57 remove a member', () => {
	test.each<[ActorName, number]>([
		['owner', 204],
		['manager', 204],
		['admin', 204],
		['member', 403],
		['stranger', 403],
	])('%s removing a member gets %i', async (actor, status) => {
		const target = await api('post', `/projects/${projectId}/members`, 'admin')
			.send({ userId: accounts.invitee.id })
			.expect(201);
		expect(target.status).toBe(201);
		await api('delete', `/projects/${projectId}/members/${accounts.invitee.id}`, actor).expect(
			status,
		);
	});

	test('unassigns their tasks and keeps the tasks and the account', async () => {
		const task = await api('post', `/projects/${projectId}/tasks`, 'owner')
			.send({ title: 'Assigned', assigneeId: accounts.member.id })
			.expect(201);
		await api('delete', `/projects/${projectId}/members/${accounts.member.id}`, 'owner').expect(
			204,
		);
		const stored = await database
			.getRepository(Task)
			.findOneByOrFail({ id: task.body.id as string });
		expect(stored.assigneeId).toBeNull();
		expect(await database.getRepository(User).existsBy({ id: accounts.member.id })).toBe(true);
		await api('get', `/projects/${projectId}`, 'member').expect(403);
	});

	test('the Owner cannot be removed', async () => {
		await api('delete', `/projects/${projectId}/members/${accounts.owner.id}`, 'manager').expect(
			400,
		);
	});

	test('reports someone outside the project as 404', async () => {
		await api('delete', `/projects/${projectId}/members/${accounts.stranger.id}`, 'owner').expect(
			404,
		);
	});
});
