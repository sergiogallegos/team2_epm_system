import { MigrationInterface, QueryRunner } from 'typeorm';

/** Existing accounts have no name yet, so the email's local part keeps them valid. */
export class AddUserFullName1793404800000 implements MigrationInterface {
	async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(`
   ALTER TABLE users ADD COLUMN full_name VARCHAR(120);
   UPDATE users SET full_name = left(split_part(email, '@', 1), 120);
   ALTER TABLE users ALTER COLUMN full_name SET NOT NULL;
   ALTER TABLE users ADD CONSTRAINT ck_users_full_name CHECK (length(trim(full_name)) > 0);
  `);
	}

	async down(): Promise<void> {
		throw new Error('Use a new forward migration to preserve team data.');
	}
}
