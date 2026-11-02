import { MigrationInterface, QueryRunner } from 'typeorm';

/** Moves project permissions onto membership. The former manager becomes the single Owner. */
export class AddProjectMemberRole1793491200000 implements MigrationInterface {
	async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(`
   ALTER TABLE project_members ADD COLUMN role VARCHAR(20);
   INSERT INTO project_members (project_id, user_id)
    SELECT id, manager_id FROM projects
    ON CONFLICT ON CONSTRAINT pk_project_members DO NOTHING;
   UPDATE project_members AS member SET role = CASE
     WHEN project.manager_id = member.user_id THEN 'OWNER'
     WHEN account.role IN ('ADMIN','PROJECT_MANAGER') THEN 'MANAGER'
     ELSE 'MEMBER'
    END
    FROM projects AS project, users AS account
    WHERE project.id = member.project_id AND account.id = member.user_id;
   ALTER TABLE project_members ALTER COLUMN role SET NOT NULL;
   ALTER TABLE project_members ADD CONSTRAINT ck_project_members_role CHECK (role IN ('OWNER','MANAGER','MEMBER'));
   CREATE UNIQUE INDEX uq_project_members_owner ON project_members(project_id) WHERE role = 'OWNER';
   ALTER TABLE projects DROP COLUMN manager_id;
  `);
	}

	async down(): Promise<void> {
		throw new Error('Use a new forward migration to preserve team data.');
	}
}
