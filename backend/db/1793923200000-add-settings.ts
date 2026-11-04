import { MigrationInterface, QueryRunner } from 'typeorm';

/** Phase 8. Existing users keep showing their email, and existing projects keep status colors. */
export class AddSettings1793923200000 implements MigrationInterface {
	async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(`
   ALTER TABLE users ADD COLUMN show_email BOOLEAN NOT NULL DEFAULT TRUE;
   ALTER TABLE projects ADD COLUMN progress_color VARCHAR(7)
    CONSTRAINT ck_projects_progress_color
    CHECK (progress_color IN ('#0070C9','#00733A','#6941C6','#C4320A','#333333'));
  `);
	}

	async down(): Promise<void> {
		throw new Error('Use a new forward migration to preserve team data.');
	}
}
