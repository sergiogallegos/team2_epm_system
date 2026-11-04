import { MigrationInterface, QueryRunner } from 'typeorm';

/** Decision 45. Everyone starts on the White theme they already see. */
export class AddUserTheme1794182400000 implements MigrationInterface {
	async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(`
   ALTER TABLE users ADD COLUMN theme VARCHAR(20) NOT NULL DEFAULT 'WHITE'
    CONSTRAINT ck_users_theme CHECK (theme IN ('WHITE','BONE','DARK','DEEP_FOCUS','SAGE'));
  `);
	}

	async down(): Promise<void> {
		throw new Error('Use a new forward migration to preserve team data.');
	}
}
