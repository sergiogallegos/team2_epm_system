import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Decision 43. Global Project Manager and Team Member had the same rights, so the global role
 * becomes a yes or no flag. Administrators keep their access; everyone else becomes a regular user.
 */
export class ReplaceGlobalRoleWithAdminFlag1794009600000 implements MigrationInterface {
	async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(`
   ALTER TABLE users ADD COLUMN is_admin BOOLEAN NOT NULL DEFAULT FALSE;
   UPDATE users SET is_admin = TRUE WHERE role = 'ADMIN';
   ALTER TABLE users DROP CONSTRAINT ck_users_role;
   ALTER TABLE users DROP COLUMN role;
  `);
	}

	async down(): Promise<void> {
		throw new Error('Use a new forward migration to preserve team data.');
	}
}
