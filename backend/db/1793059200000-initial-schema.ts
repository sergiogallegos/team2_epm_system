import { MigrationInterface, QueryRunner } from 'typeorm';

/** Initial schema. Future changes get new migrations; never enable synchronize. */
export class InitialSchema1793059200000 implements MigrationInterface {
	async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(`
   CREATE TABLE users (
    id UUID CONSTRAINT pk_users PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(254) NOT NULL CONSTRAINT uq_users_email UNIQUE,
    password_hash TEXT NOT NULL,
    role VARCHAR(30) NOT NULL CONSTRAINT ck_users_role CHECK (role IN ('ADMIN','PROJECT_MANAGER','TEAM_MEMBER')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
   );
   CREATE TABLE projects (
    id UUID CONSTRAINT pk_projects PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(120) NOT NULL CONSTRAINT ck_projects_name CHECK (length(trim(name)) > 0),
    description VARCHAR(2000) NOT NULL DEFAULT '',
    manager_id UUID NOT NULL CONSTRAINT fk_projects_manager REFERENCES users(id),
    due_date DATE,
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE' CONSTRAINT ck_projects_status CHECK (status IN ('ACTIVE','COMPLETED')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
   );
   CREATE TABLE project_members (
    project_id UUID NOT NULL CONSTRAINT fk_members_project REFERENCES projects(id),
    user_id UUID NOT NULL CONSTRAINT fk_members_user REFERENCES users(id),
    CONSTRAINT pk_project_members PRIMARY KEY (project_id,user_id)
   );
   CREATE INDEX ix_members_user ON project_members(user_id);
   CREATE TABLE tasks (
    id UUID CONSTRAINT pk_tasks PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL CONSTRAINT fk_tasks_project REFERENCES projects(id),
    title VARCHAR(120) NOT NULL CONSTRAINT ck_tasks_title CHECK (length(trim(title)) > 0),
    description VARCHAR(2000) NOT NULL DEFAULT '', assignee_id UUID, due_date DATE,
    status VARCHAR(20) NOT NULL CONSTRAINT ck_tasks_status CHECK (status IN ('TODO','IN_PROGRESS','DONE')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT fk_tasks_assignee_membership FOREIGN KEY (project_id,assignee_id) REFERENCES project_members(project_id,user_id)
   );
   CREATE INDEX ix_tasks_project ON tasks(project_id);
   CREATE INDEX ix_tasks_assignee_due ON tasks(assignee_id,due_date);
  `);
	}

	async down(): Promise<void> {
		throw new Error('Use a new forward migration to preserve team data.');
	}
}
