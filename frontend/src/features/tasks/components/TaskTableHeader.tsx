import { ReactNode } from 'react';
import { TaskSort, TaskSortField } from '../hooks/useTaskQuery';
import { Icon } from '../../../components/common/Icon';
import { cx } from '../../../utils/cx';

const COLUMNS: { field: TaskSortField; label: string; title?: string }[] = [
	{ field: 'number', label: '#' },
	{ field: 'title', label: 'TASK' },
	{ field: 'assignee', label: 'ASSIGNEE' },
	{ field: 'status', label: 'STATUS' },
	{ field: 'startDate', label: 'START' },
	{ field: 'dueDate', label: 'DUE' },
	{ field: 'duration', label: 'DURATION', title: 'Duration (working days)' },
	{ field: 'progress', label: 'PROGRESS' },
];

interface TaskTableHeaderProps {
	sort: TaskSort;
	onSort: (field: TaskSortField) => void;
}

export function TaskTableHeader({ sort, onSort }: TaskTableHeaderProps): ReactNode {
	return (
		<div className="sticky top-0 z-10 grid h-9.5 grid-cols-task-list items-center bg-card pr-3 pl-2 text-tiny font-bold tracking-widest max-md:hidden">
			{COLUMNS.map((column) => {
				const isSorted = sort.field === column.field;

				return (
					<button
						key={column.field}
						title={column.title ?? `Sort by ${column.label.toLowerCase()}`}
						aria-sort={isSorted ? (sort.direction === 'asc' ? 'ascending' : 'descending') : 'none'}
						className={cx(
							'flex items-center gap-1 font-bold tracking-widest',
							column.field === 'number' && 'justify-center',
							isSorted ? 'text-primary' : 'text-ink-secondary',
						)}
						onClick={() => onSort(column.field)}
					>
						{column.label}
						{isSorted && (
							<span className={sort.direction === 'desc' ? 'rotate-180' : ''}>
								<Icon name="chevron-down" size={12} />
							</span>
						)}
					</button>
				);
			})}
		</div>
	);
}
