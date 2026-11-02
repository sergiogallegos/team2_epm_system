import { TaskStatus } from '../common/types';
import { UpdateTaskDto } from './task.dto';

const IN_PROGRESS_MINIMUM = 25;
const REWORK_PROGRESS = 75;
const MEMBER_EDITABLE_FIELDS = ['status', 'statusId', 'progress'];

/** Contract 49. Pure rule for the progress a task takes when its status category changes. */
export function nextProgress(progress: number, previous: TaskStatus, next: TaskStatus): number {
	if (next === TaskStatus.CANCELLED) return progress;

	if (next === TaskStatus.TODO) return 0;

	if (next === TaskStatus.DONE) return 100;

	if (previous === TaskStatus.DONE || progress === 100) return REWORK_PROGRESS;

	return Math.max(progress, IN_PROGRESS_MINIMUM);
}

export interface StatusTarget {
	id: string;
	category: TaskStatus;
}

export interface TaskStatusFacts {
	status: TaskStatus;
	statusId: string;
	progress: number;
	prevStatusId: string | null;
}

export type TaskStatusChanges = Pick<TaskStatusFacts, 'status' | 'statusId'> &
	Partial<Pick<TaskStatusFacts, 'progress' | 'prevStatusId'>>;

/**
 * What moving a task to a status changes. Progress only follows a category change, so moving
 * between two In Progress statuses keeps it. Entering Cancelled remembers the status to restore.
 */
export function getStatusChanges(task: TaskStatusFacts, target: StatusTarget): TaskStatusChanges {
	const changes: TaskStatusChanges = { status: target.category, statusId: target.id };

	if (target.category !== task.status)
		changes.progress = nextProgress(task.progress, task.status, target.category);

	if (target.category === TaskStatus.CANCELLED && task.status !== TaskStatus.CANCELLED)
		changes.prevStatusId = task.statusId;

	if (target.category !== TaskStatus.CANCELLED) changes.prevStatusId = null;

	return changes;
}

/** Search "12" or "#12" also finds task 12. Longer digit runs cannot be a stored number. */
export function parseTaskNumberSearch(search: string): number | null {
	const match = /^#?(\d{1,9})$/.exec(search.trim());

	return match ? Number(match[1]) : null;
}

/** Decision 22: an update touching anything but status and progress needs project management. */
export function requiresProjectManagement(dto: UpdateTaskDto): boolean {
	return Object.entries(dto).some(
		([field, value]) => value !== undefined && !MEMBER_EDITABLE_FIELDS.includes(field),
	);
}

/** Calendar dates compare correctly as YYYY-MM-DD text. Either date may be empty. */
export function isDateOrderValid(startDate: string | null, dueDate: string | null): boolean {
	return !startDate || !dueDate || dueDate >= startDate;
}
