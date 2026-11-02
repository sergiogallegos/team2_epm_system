import 'reflect-metadata';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { DataSource, QueryRunner } from 'typeorm';
import { InitialSchema1793059200000 } from '../db/1793059200000-initial-schema';
import { AddUserFullName1793404800000 } from '../db/1793404800000-add-user-full-name';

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

describe('add user full name', () => {
	const insertOldUser = (email: string): Promise<unknown> =>
		runner.query(`INSERT INTO users (email, password_hash, role) VALUES ($1, 'hash', 'ADMIN')`, [
			email,
		]);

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
