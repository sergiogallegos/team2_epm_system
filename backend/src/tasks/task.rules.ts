import { TaskStatus } from '../common/types';
import { UpdateTaskDto } from './task.dto';

const IN_PROGRESS_MINIMUM = 25;
const REWORK_PROGRESS = 75;
const MEMBER_EDITABLE_FIELDS = ['status', 'progress'];

/** Contract 49. Pure rule for the progress a task takes when its status category changes. */
export function nextProgress(progress: number, previous: TaskStatus, next: TaskStatus): number {
	if (next === TaskStatus.TODO) return 0;

	if (next === TaskStatus.DONE) return 100;

	if (previous === TaskStatus.DONE || progress === 100) return REWORK_PROGRESS;

	return Math.max(progress, IN_PROGRESS_MINIMUM);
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
