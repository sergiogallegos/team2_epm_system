import {
	Column,
	CreateDateColumn,
	Entity,
	PrimaryGeneratedColumn,
	PrimaryColumn,
	UpdateDateColumn,
} from 'typeorm';
import { ProjectRole, ProjectStatus } from '../common/types';
import { SafeUser } from '../users/user.entity';

/** A project and its membership are created in one transaction. */
@Entity('projects')
export class Project {
	@PrimaryGeneratedColumn('uuid') id!: string;

	@Column() name!: string;

	@Column({ default: '' }) description!: string;

	@Column({ name: 'due_date', type: 'date', nullable: true }) dueDate!: string | null;

	@Column({ type: 'varchar', default: ProjectStatus.ACTIVE }) status!: ProjectStatus;

	@CreateDateColumn({ name: 'created_at' }) createdAt!: Date;

	@UpdateDateColumn({ name: 'updated_at' }) updatedAt!: Date;
}

/** A project as seen by one user: its size and that user's role, null without membership. */
export interface ProjectSummary extends Project {
	memberCount: number;
	myRole: ProjectRole | null;
}

/** The composite key prevents duplicate membership; a partial index allows one Owner. */
@Entity('project_members')
export class ProjectMember {
	@PrimaryColumn({ name: 'project_id', type: 'uuid' }) projectId!: string;

	@PrimaryColumn({ name: 'user_id', type: 'uuid' }) userId!: string;

	@Column({ type: 'varchar' }) role!: ProjectRole;
}

export interface MemberProfile extends SafeUser {
	projectRole: ProjectRole;
}
