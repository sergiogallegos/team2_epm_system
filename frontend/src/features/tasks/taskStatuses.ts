import { CSSProperties } from 'react';
import { TaskStatus, TaskStatusDefinition } from '../../types/models';
import { countOf } from '../../utils/display';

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
 * statuses are offered, last, only to those who may cancel: Owners, Managers, and administrators.
 */
export function getStatusOptions(
	statuses: TaskStatusDefinition[],
	currentId: string,
	canCancel = false,
): TaskStatusDefinition[] {
	const options = statuses.filter(
		(status) =>
			status.id === currentId ||
			(status.isActive && (canCancel || status.category !== 'CANCELLED')),
	);
	const isCancelled = (status: TaskStatusDefinition): number =>
		status.category === 'CANCELLED' ? 1 : 0;

	return options.sort((a, b) => isCancelled(a) - isCancelled(b));
}

/**
 * What deleting would do to tasks, or null when it needs no confirmation: no tasks would move, or
 * the server will refuse the delete and say why.
 */
export function getDeleteWarning(
	status: TaskStatusDefinition,
	statuses: TaskStatusDefinition[],
): string | null {
	const others = statuses.filter(
		(item) => item.category === status.category && item.id !== status.id,
	);
	const target = others.find((item) => item.isActive) ?? others[0];
	const isLastActive =
		status.isActive && status.category !== 'CANCELLED' && !others.some((item) => item.isActive);

	if (!status.taskCount || status.isDefault || !target || isLastActive) return null;

	const tasks = countOf(status.taskCount, 'task');

	return `${tasks} will move to ${target.name}.`;
}
