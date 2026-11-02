import 'reflect-metadata';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { DataSource, QueryRunner } from 'typeorm';
import { InitialSchema1793059200000 } from '../db/1793059200000-initial-schema';
import { AddUserFullName1793404800000 } from '../db/1793404800000-add-user-full-name';
import { AddProjectMemberRole1793491200000 } from '../db/1793491200000-add-project-member-role';
import { AddTaskFields1793577600000 } from '../db/1793577600000-add-task-fields';

const SCHEMA = 'migration_test';

let database: DataSource;
let runner: QueryRunner;

/** Migrations are forward-only, so each case replays them in a throwaway schema with old rows. */
beforeAll(async () => {
	await ConfigModule.forRoot();
	const url = new ConfigService().getOrThrow<string>('TEST_DATABASE_URL');

	if (new URL(url).pathname !== '/epms_test')
		throw new Error('TEST_DATABASE_URL must target epms_test.');

	database = await new DataSource({ type: 'postgres', url }).initialize();
});

beforeEach(async () => {
	runner = database.createQueryRunner();
	await runner.connect();
	await runner.query(`DROP SCHEMA IF EXISTS ${SCHEMA} CASCADE`);
	await runner.query(`CREATE SCHEMA ${SCHEMA}`);
	await runner.query(`SET search_path TO ${SCHEMA}`);
	await new InitialSchema1793059200000().up(runner);
});

afterEach(async () => {
	await runner.query(`DROP SCHEMA IF EXISTS ${SCHEMA} CASCADE`);
	await runner.query('SET search_path TO DEFAULT');
	await runner.release();
});

afterAll(async () => {
	await database.destroy();
});

async function insertOldUser(email: string, role = 'ADMIN'): Promise<string> {
	const rows: { id: string }[] = await runner.query(
		`INSERT INTO users (email, password_hash, role) VALUES ($1, 'hash', $2) RETURNING id`,
		[email, role],
	);

	return rows[0].id;
}

describe('add user full name', () => {
	test('backfills existing accounts from the email local part', async () => {
		await insertOldUser('paula.w@example.com');
		await new AddUserFullName1793404800000().up(runner);
		const rows: { full_name: string }[] = await runner.query('SELECT full_name FROM users');
		expect(rows).toEqual([{ full_name: 'paula.w' }]);
	});

	test('rejects a blank full name afterwards', async () => {
		await new AddUserFullName1793404800000().up(runner);
		await expect(
			runner.query(
				`INSERT INTO users (email, full_name, password_hash, role)
				 VALUES ('new@example.com', '   ', 'hash', 'ADMIN')`,
			),
		).rejects.toThrow('ck_users_full_name');
	});
});

describe('add project member role', () => {
	async function insertOldProject(managerId: string): Promise<string> {
		const rows: { id: string }[] = await runner.query(
			`INSERT INTO projects (name, manager_id) VALUES ('Old project', $1) RETURNING id`,
			[managerId],
		);

		return rows[0].id;
	}

	const addOldMember = (projectId: string, userId: string): Promise<unknown> =>
		runner.query('INSERT INTO project_members (project_id, user_id) VALUES ($1, $2)', [
			projectId,
			userId,
		]);

	async function migrate(): Promise<void> {
		await new AddUserFullName1793404800000().up(runner);
		await new AddProjectMemberRole1793491200000().up(runner);
	}

	async function roleOf(userId: string): Promise<string> {
		const rows: { role: string }[] = await runner.query(
			'SELECT role FROM project_members WHERE user_id = $1',
			[userId],
		);

		return rows[0]?.role;
	}

	test.each([
		['the project manager', 'TEAM_MEMBER', 'OWNER', true],
		['a global Admin', 'ADMIN', 'MANAGER', false],
		['a global Project Manager', 'PROJECT_MANAGER', 'MANAGER', false],
		['a Team Member', 'TEAM_MEMBER', 'MEMBER', false],
	])('maps %s (%s) to %s', async (_case, globalRole, expected, isManager) => {
		const creator = await insertOldUser('creator@example.com', 'PROJECT_MANAGER');
		const target = await insertOldUser('target@example.com', globalRole);
		const project = await insertOldProject(isManager ? target : creator);
		await addOldMember(project, target);
		await migrate();
		expect(await roleOf(target)).toBe(expected);
	});

	test('adds a former manager who had no membership row as Owner', async () => {
		const creator = await insertOldUser('creator@example.com', 'PROJECT_MANAGER');
		await insertOldProject(creator);
		await migrate();
		expect(await roleOf(creator)).toBe('OWNER');
	});

	test('gives each project exactly one Owner', async () => {
		const creator = await insertOldUser('creator@example.com', 'PROJECT_MANAGER');
		const project = await insertOldProject(creator);
		await addOldMember(project, creator);
		await addOldMember(project, await insertOldUser('other@example.com', 'PROJECT_MANAGER'));
		await migrate();
		const rows: { count: string }[] = await runner.query(
			`SELECT COUNT(*) AS count FROM project_members WHERE role = 'OWNER'`,
		);
		expect(rows).toEqual([{ count: '1' }]);
	});

	test('removes the redundant manager column', async () => {
		await migrate();
		const rows: unknown[] = await runner.query(
			`SELECT 1 FROM information_schema.columns
			 WHERE table_schema = $1 AND table_name = 'projects' AND column_name = 'manager_id'`,
			[SCHEMA],
		);
		expect(rows).toEqual([]);
	});

	test('rejects a second Owner afterwards', async () => {
		const creator = await insertOldUser('creator@example.com', 'PROJECT_MANAGER');
		const other = await insertOldUser('other@example.com', 'TEAM_MEMBER');
		const project = await insertOldProject(creator);
		await migrate();
		await expect(
			runner.query(
				`INSERT INTO project_members (project_id, user_id, role) VALUES ($1, $2, 'OWNER')`,
				[project, other],
			),
		).rejects.toThrow('uq_project_members_owner');
	});
});

describe('add task fields', () => {
	async function prepare(): Promise<{ first: string; second: string }> {
		const owner = await insertOldUser('owner@example.com', 'PROJECT_MANAGER');
		const addProject = async (name: string): Promise<string> => {
			const rows: { id: string }[] = await runner.query(
				'INSERT INTO projects (name, manager_id) VALUES ($1, $2) RETURNING id',
				[name, owner],
			);

			return rows[0].id;
		};

		return { first: await addProject('First'), second: await addProject('Second') };
	}

	const addOldTask = (
		projectId: string,
		title: string,
		status: string,
		day = 10,
	): Promise<unknown> =>
		runner.query(
			'INSERT INTO tasks (project_id, title, status, created_at) VALUES ($1, $2, $3, $4)',
			[projectId, title, status, `2026-10-${day}T00:00:00Z`],
		);

	const migrate = async (): Promise<void> => {
		await new AddUserFullName1793404800000().up(runner);
		await new AddProjectMemberRole1793491200000().up(runner);
		await new AddTaskFields1793577600000().up(runner);
	};

	test('numbers tasks per project in creation order', async () => {
		const { first, second } = await prepare();
		await addOldTask(first, 'Later', 'TODO', 20);
		await addOldTask(first, 'Earlier', 'TODO', 10);
		await addOldTask(second, 'Only', 'TODO', 15);
		await migrate();
		const rows: unknown[] = await runner.query(
			'SELECT title, task_number FROM tasks ORDER BY title',
		);
		expect(rows).toEqual([
			{ title: 'Earlier', task_number: 1 },
			{ title: 'Later', task_number: 2 },
			{ title: 'Only', task_number: 1 },
		]);
	});

	test('continues each project counter after its last task', async () => {
		const { first, second } = await prepare();
		await addOldTask(first, 'One', 'TODO', 10);
		await addOldTask(first, 'Two', 'TODO', 11);
		await migrate();
		const rows: { id: string; next_task_number: number }[] = await runner.query(
			'SELECT id, next_task_number FROM projects',
		);
		const counters = new Map(rows.map((row) => [row.id, row.next_task_number]));
		expect(counters.get(first)).toBe(3);
		expect(counters.get(second)).toBe(1);
	});

	test.each([
		['TODO', 0],
		['IN_PROGRESS', 25],
		['DONE', 100],
	])('sets %s progress to %i with Medium priority', async (status, progress) => {
		const { first } = await prepare();
		await addOldTask(first, 'Task', status);
		await migrate();
		const rows: unknown[] = await runner.query('SELECT progress, priority FROM tasks');
		expect(rows).toEqual([{ progress, priority: 'MEDIUM' }]);
	});

	test('keeps an old due date, which has no start date to conflict with', async () => {
		const { first } = await prepare();
		await addOldTask(first, 'Task', 'TODO');
		await runner.query("UPDATE tasks SET due_date = '2020-01-01'");
		await migrate();
		const rows: { start_date: string | null }[] = await runner.query(
			'SELECT start_date FROM tasks',
		);
		expect(rows[0].start_date).toBeNull();
	});
});
