import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Decision 44. Names are entered as a first and a last name. Existing names split at the first
 * space; a one-word name keeps an empty last name until its owner adds one in Account.
 */
export class SplitFullName1794096000000 implements MigrationInterface {
	async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(`
   ALTER TABLE users ADD COLUMN first_name VARCHAR(120), ADD COLUMN last_name VARCHAR(120);
   UPDATE users SET
    first_name = split_part(trim(full_name), ' ', 1),
    last_name = trim(substr(trim(full_name), length(split_part(trim(full_name), ' ', 1)) + 1));
   ALTER TABLE users
    ALTER COLUMN first_name SET NOT NULL,
    ALTER COLUMN last_name SET NOT NULL,
    ADD CONSTRAINT ck_users_first_name CHECK (length(trim(first_name)) > 0),
    DROP COLUMN full_name;
  `);
	}

	async down(): Promise<void> {
		throw new Error('Use a new forward migration to preserve team data.');
	}
}
