import { MigrationInterface, QueryRunner } from 'typeorm';

/** Adds the redesigned task fields. Existing tasks are numbered in the order they were created. */
export class AddTaskFields1793577600000 implements MigrationInterface {
	async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(`
   ALTER TABLE projects ADD COLUMN next_task_number INTEGER NOT NULL DEFAULT 1;
   ALTER TABLE tasks
    ADD COLUMN task_number INTEGER,
    ADD COLUMN priority VARCHAR(10) NOT NULL DEFAULT 'MEDIUM' CONSTRAINT ck_tasks_priority CHECK (priority IN ('LOW','MEDIUM','HIGH')),
    ADD COLUMN start_date DATE,
    ADD COLUMN progress SMALLINT NOT NULL DEFAULT 0 CONSTRAINT ck_tasks_progress CHECK (progress BETWEEN 0 AND 100),
    ADD COLUMN estimated_hours NUMERIC(6,2) CONSTRAINT ck_tasks_estimated_hours CHECK (estimated_hours >= 0),
    ADD CONSTRAINT ck_tasks_date_order CHECK (due_date >= start_date);
   UPDATE tasks SET task_number = numbered.task_number
    FROM (
     SELECT id, ROW_NUMBER() OVER (PARTITION BY project_id ORDER BY created_at, id) AS task_number
     FROM tasks
    ) AS numbered
    WHERE tasks.id = numbered.id;
   UPDATE tasks SET progress = CASE status WHEN 'DONE' THEN 100 WHEN 'IN_PROGRESS' THEN 25 ELSE 0 END;
   UPDATE projects SET next_task_number = counters.next_number
    FROM (SELECT project_id, MAX(task_number) + 1 AS next_number FROM tasks GROUP BY project_id) AS counters
    WHERE projects.id = counters.project_id;
   ALTER TABLE tasks ALTER COLUMN task_number SET NOT NULL;
   ALTER TABLE tasks ADD CONSTRAINT uq_tasks_project_number UNIQUE (project_id, task_number);
  `);
	}

	async down(): Promise<void> {
		throw new Error('Use a new forward migration to preserve team data.');
	}
}
