import { TaskStatus } from '../common/types';

const CATEGORY_ORDER = [
	TaskStatus.TODO,
	TaskStatus.IN_PROGRESS,
	TaskStatus.DONE,
	TaskStatus.CANCELLED,
];

export interface StatusFacts {
	id: string;
	category: TaskStatus;
	isActive: boolean;
	isDefault: boolean;
	position: number;
}

export interface StatusChange {
	category?: TaskStatus;
	isActive?: boolean;
}

/** Category order, then the order set in Settings. Board columns and pickers both use it. */
export function sortStatuses<T extends StatusFacts>(statuses: T[]): T[] {
	return [...statuses].sort(
		(a, b) =>
			CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category) ||
			a.position - b.position,
	);
}

function isLastInCategory(status: StatusFacts, statuses: StatusFacts[]): boolean {
	return statuses.filter((item) => item.category === status.category).length === 1;
}

/** Why a category or active change is refused, or null when it is allowed. */
export function getStatusChangeError(
	status: StatusFacts,
	statuses: StatusFacts[],
	change: StatusChange,
): string | null {
	if (status.isDefault && change.isActive === false)
		return 'The default status cannot be turned off.';

	if (change.category === undefined || change.category === status.category) return null;

	if (status.isDefault && change.category === TaskStatus.CANCELLED)
		return 'The default status cannot be cancelled.';

	return isLastInCategory(status, statuses)
		? 'Each category needs at least one status, so this one cannot change category.'
		: null;
}

/** Why a status cannot be the default, or null. */
export function getDefaultError(category: TaskStatus): string | null {
	return category === TaskStatus.CANCELLED ? 'A cancelled status cannot be the default.' : null;
}

/** Why a status cannot be deleted, or null. Deleting moves its tasks within the same category. */
export function getDeleteError(status: StatusFacts, statuses: StatusFacts[]): string | null {
	if (status.isDefault) return "The default status can't be deleted.";

	return isLastInCategory(status, statuses)
		? 'Each category needs at least one status, so this one cannot be deleted.'
		: null;
}

/** The first status of a category, preferring active ones. Other rules keep a category non-empty. */
export function pickFirstInCategory<T extends StatusFacts>(
	statuses: T[],
	category: TaskStatus,
	excludedId?: string,
): T | undefined {
	const candidates = sortStatuses(statuses).filter(
		(status) => status.category === category && status.id !== excludedId,
	);

	return candidates.find((status) => status.isActive) ?? candidates[0];
}

/** The neighbor to swap with when moving a status within its category. */
export function pickNeighbor<T extends StatusFacts>(
	statuses: T[],
	status: T,
	direction: 'up' | 'down',
): T | undefined {
	const sameCategory = sortStatuses(statuses).filter((item) => item.category === status.category);
	const index = sameCategory.findIndex((item) => item.id === status.id);

	return sameCategory[direction === 'up' ? index - 1 : index + 1];
}
