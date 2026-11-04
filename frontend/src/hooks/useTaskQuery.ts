import { useEffect, useState } from 'react';

const SEARCH_DELAY_MS = 250;

export const UNASSIGNED_FILTER = 'unassigned';

export type TaskSortField =
	'number' | 'title' | 'assignee' | 'status' | 'startDate' | 'dueDate' | 'duration' | 'progress';

export interface TaskSort {
	field: TaskSortField;
	direction: 'asc' | 'desc';
}

export interface TaskQuery {
	search: string;
	sort: TaskSort;
	assignees: string[];
	queryString: string;
	hasFilters: boolean;
	isShowingCancelled: boolean;
	onToggleCancelled: (isShowing: boolean) => void;
	onSearch: (search: string) => void;
	onSort: (field: TaskSortField) => void;
	onToggleAssignee: (assignee: string) => void;
	onClearAssignees: () => void;
	onClearFilters: () => void;
}

/** The request for a search, sort, and assignee filter. */
export function buildTaskQueryString(
	search: string,
	sort: TaskSort,
	assignees: string[],
	isShowingCancelled = false,
): string {
	const params = new URLSearchParams({ sort: sort.field, direction: sort.direction });

	if (search.trim()) params.set('search', search.trim());

	if (assignees.length) params.set('assignees', assignees.join(','));

	if (isShowingCancelled) params.set('includeCancelled', 'true');

	return params.toString();
}

/** Selecting the sorted column again reverses it; a new column starts ascending. */
export function getNextSort(current: TaskSort, field: TaskSortField): TaskSort {
	if (current.field !== field) return { field, direction: 'asc' };

	return { field, direction: current.direction === 'asc' ? 'desc' : 'asc' };
}

/** The List shows cancelled tasks from the start; the Board never shows them. */
export function useTaskQuery({ isShowingCancelled: initial = false } = {}): TaskQuery {
	const [search, setSearch] = useState('');
	const [appliedSearch, setAppliedSearch] = useState('');
	const [sort, setSort] = useState<TaskSort>({ field: 'number', direction: 'asc' });
	const [assignees, setAssignees] = useState<string[]>([]);
	const [isShowingCancelled, setIsShowingCancelled] = useState(initial);

	useEffect(() => {
		const timer = setTimeout(() => setAppliedSearch(search), SEARCH_DELAY_MS);

		return () => clearTimeout(timer);
	}, [search]);

	return {
		search,
		sort,
		assignees,
		queryString: buildTaskQueryString(appliedSearch, sort, assignees, isShowingCancelled),
		hasFilters: search.trim() !== '' || assignees.length > 0,
		isShowingCancelled,
		onToggleCancelled: setIsShowingCancelled,
		onSearch: setSearch,
		onSort: (field) => setSort(getNextSort(sort, field)),
		onToggleAssignee: (assignee) =>
			setAssignees(
				assignees.includes(assignee)
					? assignees.filter((value) => value !== assignee)
					: [...assignees, assignee],
			),
		onClearAssignees: () => setAssignees([]),
		onClearFilters: () => {
			setSearch('');
			setAssignees([]);
		},
	};
}
