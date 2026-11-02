import { MigrationInterface, QueryRunner } from 'typeorm';

/** Decision 23. Only a token hash is stored, and one invitation per email can be pending. */
export class AddProjectInvitations1793836800000 implements MigrationInterface {
	async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(`
   CREATE TABLE project_invitations (
    id UUID CONSTRAINT pk_project_invitations PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL CONSTRAINT fk_invitations_project REFERENCES projects(id) ON DELETE CASCADE,
    email VARCHAR(254) NOT NULL CONSTRAINT ck_invitations_email CHECK (email = lower(email)),
    role VARCHAR(20) NOT NULL CONSTRAINT ck_invitations_role CHECK (role IN ('MANAGER','MEMBER')),
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING'
     CONSTRAINT ck_invitations_status CHECK (status IN ('PENDING','CANCELLED','ACCEPTED')),
    token_hash CHAR(64) NOT NULL CONSTRAINT uq_invitations_token_hash UNIQUE,
    invited_by UUID NOT NULL CONSTRAINT fk_invitations_inviter REFERENCES users(id),
    last_link_at TIMESTAMPTZ NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
   );
   CREATE UNIQUE INDEX uq_invitations_one_pending ON project_invitations(project_id, email)
    WHERE status = 'PENDING';
  `);
	}

	async down(): Promise<void> {
		throw new Error('Use a new forward migration to preserve team data.');
	}
}
