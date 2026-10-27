import {
	Column,
	CreateDateColumn,
	Entity,
	PrimaryGeneratedColumn,
	UpdateDateColumn,
} from 'typeorm';
import { TaskStatus } from '../common/types';

/** The database also enforces that an assignee belongs to this project. */
@Entity('tasks')
export class Task {
	@PrimaryGeneratedColumn('uuid') id!: string;

	@Column({ name: 'project_id', type: 'uuid' }) projectId!: string;

	@Column() title!: string;

	@Column({ default: '' }) description!: string;

	@Column({ name: 'assignee_id', type: 'uuid', nullable: true }) assigneeId!: string | null;

	@Column({ name: 'due_date', type: 'date', nullable: true }) dueDate!: string | null;

	@Column({ type: 'varchar' }) status!: TaskStatus;

	@CreateDateColumn({ name: 'created_at' }) createdAt!: Date;

	@UpdateDateColumn({ name: 'updated_at' }) updatedAt!: Date;
}
