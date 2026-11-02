import {
	Column,
	CreateDateColumn,
	Entity,
	PrimaryGeneratedColumn,
	PrimaryColumn,
	UpdateDateColumn,
} from 'typeorm';

/** A project and its membership are created in one transaction. */
@Entity('projects')
export class Project {
	@PrimaryGeneratedColumn('uuid') id!: string;

	@Column() name!: string;

	@Column({ default: '' }) description!: string;

	@Column({ name: 'manager_id' }) managerId!: string;

	@Column({ name: 'due_date', type: 'date', nullable: true }) dueDate!: string | null;

	@Column({ default: 'ACTIVE' }) status!: string;

	@CreateDateColumn({ name: 'created_at' }) createdAt!: Date;

	@UpdateDateColumn({ name: 'updated_at' }) updatedAt!: Date;
}

/** A project as listed for a user, with its membership size for the project sidebar. */
export interface ProjectSummary extends Project {
	memberCount: number;
}

/** The composite key prevents duplicate membership. */
@Entity('project_members')
export class ProjectMember {
	@PrimaryColumn({ name: 'project_id', type: 'uuid' }) projectId!: string;

	@PrimaryColumn({ name: 'user_id', type: 'uuid' }) userId!: string;
}
