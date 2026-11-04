import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Per-project statuses. tasks.status stays as the category, and a composite foreign key keeps it
 * matching the chosen status, so a task can never reference another project's status.
 */
export class AddTaskStatuses1793664000000 implements MigrationInterface {
	async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(`
   CREATE TABLE task_statuses (
    id UUID CONSTRAINT pk_task_statuses PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL CONSTRAINT fk_task_statuses_project REFERENCES projects(id),
    name VARCHAR(40) NOT NULL CONSTRAINT ck_task_statuses_name CHECK (length(trim(name)) > 0),
    category VARCHAR(20) NOT NULL CONSTRAINT ck_task_statuses_category CHECK (category IN ('TODO','IN_PROGRESS','DONE','CANCELLED')),
    color VARCHAR(7) NOT NULL CONSTRAINT ck_task_statuses_color CHECK (color ~ '^#[0-9A-Fa-f]{6}$'),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    is_default BOOLEAN NOT NULL DEFAULT FALSE,
    position INTEGER NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_task_statuses_project_id_category UNIQUE (project_id, id, category),
    CONSTRAINT ck_task_statuses_default CHECK (NOT is_default OR (is_active AND category <> 'CANCELLED'))
   );
   CREATE UNIQUE INDEX uq_task_statuses_default ON task_statuses(project_id) WHERE is_default;
   INSERT INTO task_statuses (project_id, name, category, color, is_default, position)
    SELECT project.id, defaults.name, defaults.category, defaults.color, defaults.is_default, defaults.position
    FROM projects AS project
    CROSS JOIN (VALUES
     ('To Do', 'TODO', '#A6ADB4', TRUE, 0),
     ('In Progress', 'IN_PROGRESS', '#0070C9', FALSE, 1),
     ('Done', 'DONE', '#12A150', FALSE, 2),
     ('Cancelled', 'CANCELLED', '#D92D3F', FALSE, 3)
    ) AS defaults(name, category, color, is_default, position);
   ALTER TABLE tasks DROP CONSTRAINT ck_tasks_status;
   ALTER TABLE tasks ADD CONSTRAINT ck_tasks_status CHECK (status IN ('TODO','IN_PROGRESS','DONE','CANCELLED'));
   ALTER TABLE tasks ADD COLUMN status_id UUID, ADD COLUMN prev_status_id UUID;
   UPDATE tasks SET status_id = definition.id
    FROM task_statuses AS definition
    WHERE definition.project_id = tasks.project_id AND definition.category = tasks.status;
   ALTER TABLE tasks ALTER COLUMN status_id SET NOT NULL;
   ALTER TABLE tasks ADD CONSTRAINT fk_tasks_status
    FOREIGN KEY (project_id, status_id, status) REFERENCES task_statuses(project_id, id, category) ON UPDATE CASCADE;
   ALTER TABLE tasks ADD CONSTRAINT fk_tasks_prev_status
    FOREIGN KEY (prev_status_id) REFERENCES task_statuses(id) ON DELETE SET NULL;
   CREATE INDEX ix_tasks_status ON tasks(status_id);
  `);
	}

	async down(): Promise<void> {
		throw new Error('Use a new forward migration to preserve team data.');
	}
}
