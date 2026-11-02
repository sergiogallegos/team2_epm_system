import { MigrationInterface, QueryRunner } from 'typeorm';

/** To Do, In Progress, and Done must each keep an active status; older data may have none. */
export class ActivateOpenStatuses1793750400000 implements MigrationInterface {
	async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(`
   UPDATE task_statuses SET is_active = TRUE
    WHERE id IN (
     SELECT DISTINCT ON (candidate.project_id, candidate.category) candidate.id
     FROM task_statuses AS candidate
     WHERE candidate.category <> 'CANCELLED' AND NOT EXISTS (
      SELECT 1 FROM task_statuses AS active
      WHERE active.project_id = candidate.project_id
       AND active.category = candidate.category
       AND active.is_active
     )
     ORDER BY candidate.project_id, candidate.category, candidate.position
    );
  `);
	}

	async down(): Promise<void> {
		throw new Error('Use a new forward migration to preserve team data.');
	}
}
