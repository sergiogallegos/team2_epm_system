import { CSSProperties } from 'react';
import { TaskStatus, TaskStatusDefinition } from './models';

const TINT_ALPHA = '1F';
const BORDER_ALPHA = '80';

export const CATEGORY_DETAILS: {
	category: TaskStatus;
	label: string;
	description: string;
	dotClass: string;
}[] = [
	{
		category: 'TODO',
		label: 'Not started',
		description: "Counts as backlog. Work on the task hasn't begun.",
		dotClass: 'bg-status-todo',
	},
	{
		category: 'IN_PROGRESS',
		label: 'In progress',
		description: 'Work is underway. Drives progress tracking.',
		dotClass: 'bg-status-in-progress',
	},
	{
		category: 'DONE',
		label: 'Done',
		description: 'Closes the task and sets progress to 100%.',
		dotClass: 'bg-status-done',
	},
	{
		category: 'CANCELLED',
		label: 'Cancelled',
		description: 'Stopped for good. Hidden from the board, kept for history.',
		dotClass: 'bg-status-cancelled',
	},
];

/** A status color is project data, so its 12% and 50% tints are computed instead of named. */
export function getStatusTint(color: string): CSSProperties {
	return { backgroundColor: `${color}${TINT_ALPHA}`, borderColor: `${color}${BORDER_ALPHA}` };
}

/**
 * What a picker offers: active statuses, plus the current one even if turned off. Cancelled
 * statuses are left out because Cancel task and Restore task are the way in and out.
 */
export function getStatusOptions(
	statuses: TaskStatusDefinition[],
	currentId: string,
): TaskStatusDefinition[] {
	return statuses.filter(
		(status) => status.id === currentId || (status.isActive && status.category !== 'CANCELLED'),
	);
}

export function canDeleteStatus(
	status: TaskStatusDefinition,
	statuses: TaskStatusDefinition[],
): boolean {
	const inCategory = statuses.filter((item) => item.category === status.category);

	return !status.isDefault && inCategory.length > 1;
}
