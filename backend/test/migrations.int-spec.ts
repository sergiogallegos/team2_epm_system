import 'reflect-metadata';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { DataSource, QueryRunner } from 'typeorm';
import { InitialSchema1793059200000 } from '../db/1793059200000-initial-schema';
import { AddUserFullName1793404800000 } from '../db/1793404800000-add-user-full-name';
import { AddProjectMemberRole1793491200000 } from '../db/1793491200000-add-project-member-role';
import { AddTaskFields1793577600000 } from '../db/1793577600000-add-task-fields';
import { AddTaskStatuses1793664000000 } from '../db/1793664000000-add-task-statuses';
import { ActivateOpenStatuses1793750400000 } from '../db/1793750400000-activate-open-statuses';
import { ReplaceGlobalRoleWithAdminFlag1794009600000 } from '../db/1794009600000-replace-global-role-with-admin-flag';
import { SplitFullName1794096000000 } from '../db/1794096000000-split-full-name';
import { AddUserTheme1794182400000 } from '../db/1794182400000-add-user-theme';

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

describe('add task statuses', () => {
	async function prepare(): Promise<string> {
		const owner = await insertOldUser('owner@example.com', 'PROJECT_MANAGER');
		const rows: { id: string }[] = await runner.query(
			"INSERT INTO projects (name, manager_id) VALUES ('Old', $1) RETURNING id",
			[owner],
		);

		return rows[0].id;
	}

	const addOldTask = (projectId: string, title: string, status: string): Promise<unknown> =>
		runner.query('INSERT INTO tasks (project_id, title, status) VALUES ($1, $2, $3)', [
			projectId,
			title,
			status,
		]);

	const migrate = async (): Promise<void> => {
		await new AddUserFullName1793404800000().up(runner);
		await new AddProjectMemberRole1793491200000().up(runner);
		await new AddTaskFields1793577600000().up(runner);
		await new AddTaskStatuses1793664000000().up(runner);
	};

	test('gives each project the four default statuses', async () => {
		await prepare();
		await migrate();
		const rows: unknown[] = await runner.query(
			'SELECT name, category, is_default FROM task_statuses ORDER BY position',
		);
		expect(rows).toEqual([
			{ name: 'To Do', category: 'TODO', is_default: true },
			{ name: 'In Progress', category: 'IN_PROGRESS', is_default: false },
			{ name: 'Done', category: 'DONE', is_default: false },
			{ name: 'Cancelled', category: 'CANCELLED', is_default: false },
		]);
	});

	test.each(['TODO', 'IN_PROGRESS', 'DONE'])('links a %s task by category', async (status) => {
		await addOldTask(await prepare(), 'Task', status);
		await migrate();
		const rows: unknown[] = await runner.query(
			`SELECT definition.category FROM tasks
			 JOIN task_statuses AS definition ON definition.id = tasks.status_id`,
		);
		expect(rows).toEqual([{ category: status }]);
	});

	test('rejects a status from another project', async () => {
		const first = await prepare();
		await addOldTask(first, 'Task', 'TODO');
		const owner = await insertOldUser('other@example.com', 'PROJECT_MANAGER');
		await runner.query("INSERT INTO projects (name, manager_id) VALUES ('Other', $1)", [owner]);
		await migrate();
		await expect(
			runner.query(
				`UPDATE tasks SET status_id = (
				   SELECT id FROM task_statuses WHERE project_id <> $1 AND category = 'TODO'
				 )`,
				[first],
			),
		).rejects.toThrow('fk_tasks_status');
	});

	test('rejects a category that does not match the status', async () => {
		await addOldTask(await prepare(), 'Task', 'TODO');
		await migrate();
		await expect(runner.query("UPDATE tasks SET status = 'DONE'")).rejects.toThrow(
			'fk_tasks_status',
		);
	});

	test('a category change cascades to tasks', async () => {
		await addOldTask(await prepare(), 'Task', 'TODO');
		await migrate();
		await runner.query(
			"UPDATE task_statuses SET category = 'DONE', is_default = FALSE WHERE name = 'To Do'",
		);
		const rows: unknown[] = await runner.query('SELECT status FROM tasks');
		expect(rows).toEqual([{ status: 'DONE' }]);
	});

	test('rejects a second default status', async () => {
		await prepare();
		await migrate();
		await expect(
			runner.query("UPDATE task_statuses SET is_default = TRUE WHERE name = 'Done'"),
		).rejects.toThrow('uq_task_statuses_default');
	});

	test('rejects a cancelled default status', async () => {
		await prepare();
		await migrate();
		await runner.query('UPDATE task_statuses SET is_default = FALSE');
		await expect(
			runner.query("UPDATE task_statuses SET is_default = TRUE WHERE category = 'CANCELLED'"),
		).rejects.toThrow('ck_task_statuses_default');
	});
});

describe('activate open statuses', () => {
	async function prepare(): Promise<void> {
		const owner = await insertOldUser('owner@example.com', 'PROJECT_MANAGER');
		await runner.query("INSERT INTO projects (name, manager_id) VALUES ('Old', $1)", [owner]);
		await new AddUserFullName1793404800000().up(runner);
		await new AddProjectMemberRole1793491200000().up(runner);
		await new AddTaskFields1793577600000().up(runner);
		await new AddTaskStatuses1793664000000().up(runner);
	}

	const activeNames = async (): Promise<string[]> => {
		const rows: { name: string }[] = await runner.query(
			'SELECT name FROM task_statuses WHERE is_active ORDER BY position',
		);

		return rows.map((row) => row.name);
	};

	test('turns one status back on in a category with none active', async () => {
		await prepare();
		await runner.query("UPDATE task_statuses SET is_active = FALSE WHERE category = 'DONE'");
		await new ActivateOpenStatuses1793750400000().up(runner);
		expect(await activeNames()).toContain('Done');
	});

	test('leaves a category that already has an active status', async () => {
		await prepare();
		const project: { project_id: string }[] = await runner.query(
			'SELECT project_id FROM task_statuses LIMIT 1',
		);
		await runner.query(
			`INSERT INTO task_statuses (project_id, name, category, color, is_active, position)
			 VALUES ($1, 'Off', 'DONE', '#000000', FALSE, 9)`,
			[project[0].project_id],
		);
		await new ActivateOpenStatuses1793750400000().up(runner);
		expect(await activeNames()).not.toContain('Off');
	});

	test('does not turn on a turned-off Cancelled status', async () => {
		await prepare();
		await runner.query("UPDATE task_statuses SET is_active = FALSE WHERE category = 'CANCELLED'");
		await new ActivateOpenStatuses1793750400000().up(runner);
		expect(await activeNames()).not.toContain('Cancelled');
	});
});

describe('replace global role with admin flag', () => {
	test.each([
		['ADMIN', true],
		['PROJECT_MANAGER', false],
		['TEAM_MEMBER', false],
	])('maps %s to is_admin %s', async (role, expected) => {
		await insertOldUser('user@example.com', role);
		await new ReplaceGlobalRoleWithAdminFlag1794009600000().up(runner);
		const rows: { is_admin: boolean }[] = await runner.query('SELECT is_admin FROM users');
		expect(rows).toEqual([{ is_admin: expected }]);
	});

	test('removes the role column', async () => {
		await new ReplaceGlobalRoleWithAdminFlag1794009600000().up(runner);
		const rows: unknown[] = await runner.query(
			`SELECT 1 FROM information_schema.columns
			 WHERE table_schema = current_schema() AND table_name = 'users' AND column_name = 'role'`,
		);
		expect(rows).toEqual([]);
	});
});

describe('split full name', () => {
	async function namesAfterSplit(fullName: string): Promise<unknown> {
		await insertOldUser('user@example.com');
		await new AddUserFullName1793404800000().up(runner);
		await runner.query('UPDATE users SET full_name = $1', [fullName]);
		await new SplitFullName1794096000000().up(runner);
		const rows: unknown[] = await runner.query('SELECT first_name, last_name FROM users');

		return rows[0];
	}

	test.each([
		['Juan Reynosa', 'Juan', 'Reynosa'],
		['  Juan   Reynosa García ', 'Juan', 'Reynosa García'],
		['Doe', 'Doe', ''],
	])('splits %j at the first space', async (fullName, first, last) => {
		expect(await namesAfterSplit(fullName)).toEqual({ first_name: first, last_name: last });
	});

	test('removes the full name column', async () => {
		await namesAfterSplit('Juan Reynosa');
		const rows: unknown[] = await runner.query(
			`SELECT 1 FROM information_schema.columns
			 WHERE table_schema = current_schema() AND table_name = 'users' AND column_name = 'full_name'`,
		);
		expect(rows).toEqual([]);
	});
});

describe('add user theme', () => {
	test('existing accounts keep the White theme and an unknown one is rejected', async () => {
		await insertOldUser('user@example.com');
		await new AddUserTheme1794182400000().up(runner);
		expect(await runner.query('SELECT theme FROM users')).toEqual([{ theme: 'WHITE' }]);
		await expect(runner.query(`UPDATE users SET theme = 'BLUE'`)).rejects.toThrow('ck_users_theme');
	});
});
