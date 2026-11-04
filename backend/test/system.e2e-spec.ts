import 'reflect-metadata';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { DataSource } from 'typeorm';
import request from 'supertest';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/configure-app';
import { User } from '../src/users/user.entity';
import { Project, ProjectMember } from '../src/projects/project.entity';
import { Task } from '../src/tasks/task.entity';
import { ProjectRole, TaskStatus } from '../src/common/types';
import { ProjectsService } from '../src/projects/projects.service';
import { databaseOptions } from '../db/database.config';

interface Account {
	id: string;
	email: string;
	token: string;
}

let app: INestApplication;
let database: DataSource;
let manager: Account;
let member: Account;
let outsider: Account;
let admin: Account;
let projectId: string;
let taskId: string;
let fixtureUsers: User[];

const password = 'Test-password-123';

/** Every fixture's last name is Fixture, so its display name is "<local part> Fixture". */
function fixtureName(email: string): string {
	return `${email.split('@')[0]} Fixture`;
}

async function account(email: string, isAdmin = false): Promise<Account> {
	const response = await request(app.getHttpServer())
		.post('/auth/register')
		.send({ email, firstName: email.split('@')[0], lastName: 'Fixture', password })
		.expect(201);
	const id = response.body.id as string;
	// Test fixture only: public HTTP registration must never grant admin access.
	if (isAdmin) await database.getRepository(User).update(id, { isAdmin });
	const login = await request(app.getHttpServer())
		.post('/auth/login')
		.send({ email, password })
		.expect(200);

	return { id, email, token: login.body.accessToken as string };
}

function api(
	method: 'get' | 'post' | 'patch' | 'delete',
	path: string,
	user = manager,
): request.Test {
	return request(app.getHttpServer())[method](path).auth(user.token, { type: 'bearer' });
}

beforeAll(async () => {
	await ConfigModule.forRoot();
	const config = new ConfigService();
	const url = config.getOrThrow<string>('TEST_DATABASE_URL');

	// Fail closed: this suite resets data and may only use a database named epms_test.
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
	manager = await account('manager@example.com');
	member = await account('member@example.com');
	outsider = await account('outsider@example.com');
	admin = await account('admin@example.com', true);
	fixtureUsers = await database
		.getRepository(User)
		.createQueryBuilder('user')
		.addSelect('user.passwordHash')
		.getMany();
});

beforeEach(async () => {
	await database.query('TRUNCATE TABLE tasks, project_members, projects, users CASCADE');
	await database.getRepository(User).insert(fixtureUsers);
	const project = await api('post', '/projects').send({ name: 'Bridge inspection' }).expect(201);
	projectId = project.body.id as string;
	await api('post', `/projects/${projectId}/members`, admin)
		.send({ userId: member.id })
		.expect(201);
	const task = await api('post', `/projects/${projectId}/tasks`)
		.send({ title: 'Inspect supports', assigneeId: member.id, dueDate: '2026-11-20' })
		.expect(201);
	taskId = task.body.id as string;
});

afterAll(async () => {
	if (app) await app.close();
});

describe('authentication and admin access (contracts 1–11, 20)', () => {
	test('registration returns a safe, non-admin profile', async () => {
		const result = await request(app.getHttpServer())
			.post('/auth/register')
			.send({
				email: 'new@example.com',
				firstName: '  Paula ',
				lastName: ' Witherspoon ',
				password,
			})
			.expect(201);
		expect(result.body).toEqual({
			id: expect.any(String),
			email: 'new@example.com',
			firstName: 'Paula',
			lastName: 'Witherspoon',
			fullName: 'Paula Witherspoon',
			isAdmin: false,
		});
	});

	test.each([
		['a missing first name', { lastName: 'Witherspoon' }],
		['a missing last name', { firstName: 'Paula' }],
		['a blank last name', { firstName: 'Paula', lastName: '   ' }],
		['a too-long first name', { firstName: 'x'.repeat(61), lastName: 'Witherspoon' }],
		['a full name instead of parts', { fullName: 'Paula Witherspoon' }],
	])('rejects %s', async (_case, name) => {
		await request(app.getHttpServer())
			.post('/auth/register')
			.send({ email: 'new@example.com', ...name, password })
			.expect(400);
	});

	test('stores a bcrypt hash rather than the password', async () => {
		const rows: { password_hash: string }[] = await database.query(
			'SELECT password_hash FROM users WHERE id=$1',
			[member.id],
		);
		expect(rows[0].password_hash).toMatch(/^\$2[ab]\$/);
	});

	test('rejects duplicate normalized email', async () => {
		await request(app.getHttpServer())
			.post('/auth/register')
			.send({ email: ' MEMBER@EXAMPLE.COM ', firstName: 'Duplicate', lastName: 'User', password })
			.expect(409);
	});

	test('rejects public admin escalation', async () => {
		await request(app.getHttpServer())
			.post('/auth/register')
			.send({
				email: 'new@example.com',
				firstName: 'New',
				lastName: 'User',
				password,
				isAdmin: true,
			})
			.expect(400);
	});

	test.each(['wrong-password', ''])('rejects invalid password %s', async (value) => {
		await request(app.getHttpServer())
			.post('/auth/login')
			.send({ email: member.email, password: value })
			.expect(value ? 401 : 400);
	});

	test('rejects absent tokens', async () => {
		await request(app.getHttpServer()).get('/projects').expect(401);
	});

	test('rejects tampered tokens', async () => {
		await request(app.getHttpServer())
			.get('/projects')
			.auth('not-a-signed-jwt', { type: 'bearer' })
			.expect(401);
	});

	test('returns verified identity', async () => {
		const result = await api('get', '/auth/me', member).expect(200);
		expect(result.body.userId).toBe(member.id);
	});

	test('the current profile includes the stored full name', async () => {
		const result = await api('get', '/auth/me', member).expect(200);
		expect(result.body.fullName).toBe(fixtureName(member.email));
	});

	test('admin grants admin access; new login receives it', async () => {
		await api('patch', `/users/${member.id}/admin`, admin).send({ isAdmin: true }).expect(200);
		const login = await request(app.getHttpServer())
			.post('/auth/login')
			.send({ email: member.email, password })
			.expect(200);
		const profile = await api('get', '/auth/me', {
			...member,
			token: login.body.accessToken as string,
		}).expect(200);
		expect(profile.body.isAdmin).toBe(true);
		await api('patch', `/users/${member.id}/admin`, admin).send({ isAdmin: false }).expect(200);
	});

	test('a non-admin cannot grant admin access', async () => {
		await api('patch', `/users/${member.id}/admin`).send({ isAdmin: true }).expect(403);
	});

	test.each([{ isAdmin: 'true' }, { role: 'ADMIN' }, {}])('rejects %j', async (body) => {
		await api('patch', `/users/${member.id}/admin`, admin).send(body).expect(400);
	});

	test('an admin cannot change their own admin access', async () => {
		await api('patch', `/users/${admin.id}/admin`, admin).send({ isAdmin: false }).expect(400);
	});
});

describe('projects (contracts 12–19, 29)', () => {
	test('creator is a member after project creation', async () => {
		expect(
			await database.getRepository(ProjectMember).existsBy({ projectId, userId: manager.id }),
		).toBe(true);
	});

	test('project lists include the member count', async () => {
		const result = await api('get', '/projects', member).expect(200);
		expect(result.body.map((project: { memberCount: number }) => project.memberCount)).toEqual([2]);
	});

	test('lists only personal memberships', async () => {
		const result = await api('get', '/projects', outsider).expect(200);
		expect(result.body).toEqual([]);
	});

	test('members can see joined projects', async () => {
		const result = await api('get', '/projects', member).expect(200);
		expect(result.body.map((project: Project) => project.id)).toEqual([projectId]);
	});

	test('any user can create a project and becomes its Owner', async () => {
		const result = await api('post', '/projects', outsider).send({ name: 'Mine' }).expect(201);
		const owned = await api('get', `/projects/${result.body.id as string}`, outsider).expect(200);
		expect(owned.body).toMatchObject({ myRole: ProjectRole.OWNER, memberCount: 1 });
	});

	test('lists include the role of the requesting user', async () => {
		const result = await api('get', '/projects', member).expect(200);
		expect(result.body[0].myRole).toBe(ProjectRole.MEMBER);
	});

	test('manager edits project fields', async () => {
		const result = await api('patch', `/projects/${projectId}`)
			.send({ name: 'Updated', status: 'COMPLETED', dueDate: '2026-12-01' })
			.expect(200);
		expect(result.body).toMatchObject({
			name: 'Updated',
			status: 'COMPLETED',
			dueDate: '2026-12-01',
		});
	});

	test('a partial project edit returns the unchanged fields', async () => {
		await api('patch', `/projects/${projectId}`).send({ dueDate: '2026-12-01' }).expect(200);
		const result = await api('patch', `/projects/${projectId}`)
			.send({ name: 'Only name' })
			.expect(200);
		expect(result.body).toMatchObject({
			name: 'Only name',
			dueDate: '2026-12-01',
			status: 'ACTIVE',
		});
	});

	test('member cannot edit a project', async () => {
		await api('patch', `/projects/${projectId}`, member).send({ name: 'Forbidden' }).expect(403);
	});

	test('member cannot add project members', async () => {
		await api('post', `/projects/${projectId}/members`, member)
			.send({ userId: outsider.id })
			.expect(403);
	});

	test('duplicate member assignment is idempotent', async () => {
		await api('post', `/projects/${projectId}/members`, admin)
			.send({ userId: member.id })
			.expect(201);
		expect(
			await database.getRepository(ProjectMember).countBy({ projectId, userId: member.id }),
		).toBe(1);
	});

	test('invalid project ID is rejected', async () => {
		await api('patch', '/projects/not-a-uuid').send({ name: 'Bad' }).expect(400);
	});

	test('missing project is 404', async () => {
		await api('patch', '/projects/00000000-0000-4000-8000-000000000000')
			.send({ name: 'Missing' })
			.expect(404);
	});

	test.each([{ name: ' ' }, { name: 'x', extra: true }, { name: null }])(
		'rejects invalid project input %j',
		async (body) => {
			await api('post', '/projects').send(body).expect(400);
		},
	);

	test('rolls back project creation when membership insert fails', async () => {
		const service = app.get(ProjectsService);
		const before = await database.getRepository(Project).count();
		// Force the second write to fail inside the real transaction.
		await database.query(
			`CREATE FUNCTION reject_membership() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'forced test failure'; END $$`,
		);

		await database.query(
			'CREATE TRIGGER test_reject_membership BEFORE INSERT ON project_members FOR EACH ROW EXECUTE FUNCTION reject_membership()',
		);

		try {
			await service
				.create(
					{ name: 'Must roll back' },
					{ userId: manager.id, email: manager.email, isAdmin: false },
				)
				.catch(() => undefined);

			expect(await database.getRepository(Project).count()).toBe(before);
		} finally {
			await database.query('DROP TRIGGER test_reject_membership ON project_members');
			await database.query('DROP FUNCTION reject_membership()');
		}
	});
});

describe('tasks and dashboard (contracts 21–37)', () => {
	test('created task starts in To Do', async () => {
		expect((await database.getRepository(Task).findOneByOrFail({ id: taskId })).status).toBe(
			TaskStatus.TODO,
		);
	});

	test('rejects nonmember assignment and preserves old assignee', async () => {
		await api('patch', `/tasks/${taskId}/assignee`).send({ userId: outsider.id }).expect(400);
		expect((await database.getRepository(Task).findOneByOrFail({ id: taskId })).assigneeId).toBe(
			member.id,
		);
	});

	test('assignment succeeds after adding project membership', async () => {
		await api('post', `/projects/${projectId}/members`, admin)
			.send({ userId: outsider.id })
			.expect(201);
		const result = await api('patch', `/tasks/${taskId}/assignee`)
			.send({ userId: outsider.id })
			.expect(200);
		expect(result.body.assigneeId).toBe(outsider.id);
	});

	test('member can create tasks; outsider cannot', async () => {
		await api('post', `/projects/${projectId}/tasks`, outsider).send({ title: 'No' }).expect(403);
		await api('post', `/projects/${projectId}/tasks`, member).send({ title: 'Mine' }).expect(201);
	});

	test('member can reassign tasks', async () => {
		await api('patch', `/tasks/${taskId}/assignee`, member)
			.send({ userId: manager.id })
			.expect(200);
	});

	test('member can change due dates; outsider cannot', async () => {
		const path = `/tasks/${taskId}/due-date`;
		await api('patch', path, outsider).send({ dueDate: '2026-12-01' }).expect(403);
		await api('patch', path, member).send({ dueDate: '2026-12-01' }).expect(200);
	});

	test('member cannot delete tasks', async () => {
		await api('delete', `/tasks/${taskId}`, member).expect(403);
	});

	test('manager can change due dates', async () => {
		const result = await api('patch', `/tasks/${taskId}/due-date`)
			.send({ dueDate: '2026-12-01' })
			.expect(200);
		expect(result.body.dueDate).toBe('2026-12-01');
	});

	test.each(['2026-02-30', 'tomorrow', '2026-12-01T23:00:00Z'])(
		'rejects invalid calendar date %s',
		async (dueDate) => {
			await api('patch', `/tasks/${taskId}/due-date`).send({ dueDate }).expect(400);
		},
	);

	test('assigned member completes the task and dashboard reflects it', async () => {
		await api('patch', `/tasks/${taskId}/status`, member)
			.send({ status: TaskStatus.IN_PROGRESS })
			.expect(200);

		await api('patch', `/tasks/${taskId}/status`, member)
			.send({ status: TaskStatus.DONE })
			.expect(200);
		const result = await api('get', '/dashboard/summary', member).expect(200);
		expect(result.body).toEqual({ todo: 0, inProgress: 0, done: 1 });
	});

	test('other members cannot change task status', async () => {
		await api('patch', `/tasks/${taskId}/status`, outsider)
			.send({ status: TaskStatus.DONE })
			.expect(403);
	});

	test('rejects unknown statuses', async () => {
		await api('patch', `/tasks/${taskId}/status`).send({ status: 'BLOCKED' }).expect(400);
	});

	test('nonmembers cannot read project tasks', async () => {
		await api('get', `/projects/${projectId}/tasks`, outsider).expect(403);
	});

	test('personal tasks cannot be selected by another user ID', async () => {
		await api('get', `/dashboard/tasks?userId=${member.id}`, outsider).expect(400);
	});

	test('empty dashboard includes zero counts', async () => {
		const result = await api('get', '/dashboard/summary', outsider).expect(200);
		expect(result.body).toEqual({ todo: 0, inProgress: 0, done: 0 });
	});

	test('assigned task list contains only personal tasks', async () => {
		const result = await api('get', '/dashboard/tasks', outsider).expect(200);
		expect(result.body).toEqual([]);
	});

	test('database rejects nonmember assignment independently of the API', async () => {
		await expect(
			database.query('UPDATE tasks SET assignee_id=$1 WHERE id=$2', [outsider.id, taskId]),
		).rejects.toMatchObject({ code: '23503' });
	});

	test('database rejects an invalid status independently of the API', async () => {
		await expect(
			database.query("UPDATE tasks SET status='INVALID' WHERE id=$1", [taskId]),
		).rejects.toMatchObject({ code: '23514' });
	});

	test('pagination rejects unbounded requests', async () => {
		await api('get', '/projects?limit=10000').expect(400);
	});

	test('dashboard summary is not limited to a single page', async () => {
		const { statusId } = await database.getRepository(Task).findOneByOrFail({ id: taskId });
		await database.getRepository(Task).insert(
			Array.from({ length: 51 }, (_, index) => ({
				statusId,
				projectId,
				title: `Task ${index}`,
				taskNumber: index + 2,
				assigneeId: member.id,
				status: TaskStatus.TODO,
			})),
		);
		const result = await api('get', '/dashboard/summary', member).expect(200);
		expect(result.body.todo).toBe(52);
	});
});

describe('user selection lists', () => {
	test('administrators receive safe user options ordered by email', async () => {
		const result = await api('get', '/users', admin).expect(200);
		expect(result.body).toEqual(
			[admin, manager, member, outsider].map((user) => ({
				id: user.id,
				email: user.email,
				firstName: user.email.split('@')[0],
				lastName: 'Fixture',
				fullName: fixtureName(user.email),
				isAdmin: user === admin,
			})),
		);
	});

	test('administrators can load user options', async () => {
		await api('get', '/users', admin).expect(200);
	});

	test('team members cannot browse the user directory', async () => {
		await api('get', '/users', member).expect(403);
	});

	test('project managers cannot browse the user directory', async () => {
		await api('get', '/users', manager).expect(403);
	});

	test('the user directory requires authentication', async () => {
		await request(app.getHttpServer()).get('/users').expect(401);
	});

	test('user options support bounded pagination', async () => {
		const result = await api('get', '/users?offset=1&limit=1', admin).expect(200);
		expect(result.body.map((user: User) => user.id)).toEqual([manager.id]);
	});

	test('rejects an excessive directory page size', async () => {
		await api('get', '/users?limit=101', admin).expect(400);
	});

	test('eligible assignees include only project members', async () => {
		const result = await api('get', `/projects/${projectId}/members`).expect(200);
		expect(result.body.map((user: User) => user.email).sort()).toEqual(
			[manager.email, member.email].sort(),
		);
	});

	test('a member can read safe profiles in their own project', async () => {
		const result = await api('get', `/projects/${projectId}/members`, member).expect(200);
		expect(
			result.body.every(
				(user: Record<string, unknown>) =>
					Object.keys(user).sort().join(',') ===
					'email,firstName,fullName,id,isAdmin,lastName,projectRole',
			),
		).toBe(true);
	});

	test('outsiders cannot read project membership', async () => {
		await api('get', `/projects/${projectId}/members`, outsider).expect(403);
	});

	test('adding a user makes them eligible for the task picker', async () => {
		await api('post', `/projects/${projectId}/members`, admin)
			.send({ userId: outsider.id })
			.expect(201);
		const result = await api('get', `/projects/${projectId}/members`).expect(200);
		expect(result.body.map((user: User) => user.id)).toContain(outsider.id);
	});
});
