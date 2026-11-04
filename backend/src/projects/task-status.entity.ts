import {
	Column,
	CreateDateColumn,
	Entity,
	PrimaryGeneratedColumn,
	UpdateDateColumn,
} from 'typeorm';
import { TaskStatus } from '../common/types';

/** A status a project defines. Its category is the fixed TaskStatus that rules rely on. */
@Entity('task_statuses')
export class TaskStatusDefinition {
	@PrimaryGeneratedColumn('uuid') id!: string;

	@Column({ name: 'project_id', type: 'uuid' }) projectId!: string;

	@Column() name!: string;

	@Column({ type: 'varchar' }) category!: TaskStatus;

	@Column() color!: string;

	@Column({ name: 'is_active', default: true }) isActive!: boolean;

	@Column({ name: 'is_default', default: false }) isDefault!: boolean;

	@Column({ type: 'int' }) position!: number;

	@CreateDateColumn({ name: 'created_at' }) createdAt!: Date;

	@UpdateDateColumn({ name: 'updated_at' }) updatedAt!: Date;
}

export interface TaskStatusWithCount extends TaskStatusDefinition {
	taskCount: number;
}

/** The statuses every new project starts with; To Do is what new tasks use. */
export function getDefaultStatuses(projectId: string): Partial<TaskStatusDefinition>[] {
	return [
		{ name: 'To Do', category: TaskStatus.TODO, color: '#A6ADB4', isDefault: true },
		{ name: 'In Progress', category: TaskStatus.IN_PROGRESS, color: '#0070C9' },
		{ name: 'Done', category: TaskStatus.DONE, color: '#12A150' },
		{ name: 'Cancelled', category: TaskStatus.CANCELLED, color: '#D92D3F' },
	].map((status, position) => ({ ...status, projectId, position }));
}
