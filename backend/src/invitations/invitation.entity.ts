import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { ProjectRole } from '../common/types';

export enum InvitationStatus {
	PENDING = 'PENDING',
	CANCELLED = 'CANCELLED',
	ACCEPTED = 'ACCEPTED',
}

/** The token itself is never stored, so a database read cannot produce a working link. */
@Entity('project_invitations')
export class ProjectInvitation {
	@PrimaryGeneratedColumn('uuid') id!: string;

	@Column({ name: 'project_id', type: 'uuid' }) projectId!: string;

	@Column() email!: string;

	@Column({ type: 'varchar' }) role!: ProjectRole;

	@Column({ type: 'varchar', default: InvitationStatus.PENDING }) status!: InvitationStatus;

	@Column({ name: 'token_hash', type: 'char', length: 64 }) tokenHash!: string;

	@Column({ name: 'invited_by', type: 'uuid' }) invitedBy!: string;

	@Column({ name: 'last_link_at', type: 'timestamptz' }) lastLinkAt!: Date;

	@Column({ name: 'expires_at', type: 'timestamptz' }) expiresAt!: Date;

	@CreateDateColumn({ name: 'created_at' }) createdAt!: Date;
}

/** What Owners and Managers see in the Invitations table. */
export type InvitationView = Pick<
	ProjectInvitation,
	'id' | 'email' | 'role' | 'status' | 'lastLinkAt' | 'expiresAt'
>;

/** Returned only when a link is created; the token cannot be read again later. */
export interface IssuedInvitation extends InvitationView {
	token: string;
}

/** Contract 55: what the holder of a valid link sees before joining. */
export interface InvitationPreview {
	email: string;
	role: ProjectRole;
	projectName: string;
	inviterName: string;
	expiresAt: Date;
}

export interface AcceptedInvitation {
	projectId: string;
	projectName: string;
	role: ProjectRole;
}
