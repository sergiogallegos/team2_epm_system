import {
	Column,
	CreateDateColumn,
	Entity,
	PrimaryGeneratedColumn,
	UpdateDateColumn,
} from 'typeorm';
import { TaskPriority, TaskStatus } from '../common/types';

/** The database also enforces that an assignee belongs to this project. */
@Entity('tasks')
export class Task {
	@PrimaryGeneratedColumn('uuid') id!: string;

	@Column({ name: 'project_id', type: 'uuid' }) projectId!: string;

	@Column({ name: 'task_number', type: 'int' }) taskNumber!: number;

	@Column() title!: string;

	@Column({ default: '' }) description!: string;

	@Column({ name: 'assignee_id', type: 'uuid', nullable: true }) assigneeId!: string | null;

	@Column({ type: 'varchar', default: TaskPriority.MEDIUM }) priority!: TaskPriority;

	@Column({ name: 'start_date', type: 'date', nullable: true }) startDate!: string | null;

	@Column({ name: 'due_date', type: 'date', nullable: true }) dueDate!: string | null;

	@Column({ type: 'smallint', default: 0 }) progress!: number;

	/** PostgreSQL returns NUMERIC as text, so the API would otherwise expose a string. */
	@Column({
		name: 'estimated_hours',
		type: 'numeric',
		nullable: true,
		transformer: {
			to: (value: number | null | undefined) => value,
			from: (value: string | null) => (value === null ? null : Number(value)),
		},
	})
	estimatedHours!: number | null;

	/** The category, kept matching statusId by a composite foreign key. */
	@Column({ type: 'varchar' }) status!: TaskStatus;

	@Column({ name: 'status_id', type: 'uuid' }) statusId!: string;

	/** Where Restore returns a cancelled task. */
	@Column({ name: 'prev_status_id', type: 'uuid', nullable: true }) prevStatusId!: string | null;

	@CreateDateColumn({ name: 'created_at' }) createdAt!: Date;

	@UpdateDateColumn({ name: 'updated_at' }) updatedAt!: Date;
}

export interface OpenTaskCount {
	assigneeId: string | null;
	count: number;
}
