import { ReactNode } from 'react';
import { formatShortDate } from '../../../utils/display';
import { PRIORITY_LABELS, Task } from '../../../types/models';
import { countWorkingDays, getLocalToday } from '../../../utils/workingDays';
import { Icon } from '../../../components/common/Icon';
import { cx } from '../../../utils/cx';

function isOverdue(task: Task): boolean {
	return Boolean(
		task.dueDate && task.dueDate < getLocalToday() && !['DONE', 'CANCELLED'].includes(task.status),
	);
}

interface BoardCardMetaProps {
	task: Task;
}

/** Cards show only Low and High, since Medium is the normal case. */
export function BoardCardMeta({ task }: BoardCardMetaProps): ReactNode {
	const duration = countWorkingDays(task.startDate, task.dueDate);
	const isHigh = task.priority === 'HIGH';

	return (
		<span className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1.5 text-xs text-ink-secondary">
			{task.priority !== 'MEDIUM' && (
				<span
					className={cx(
						'flex items-center gap-1 rounded-control border px-2 py-0.5 font-semibold whitespace-nowrap',
						isHigh
							? 'border-danger-border bg-danger-bg text-danger'
							: 'border-success-border bg-success-bg text-success',
					)}
				>
					<Icon name="flag" size={12} />
					{PRIORITY_LABELS[task.priority]}
				</span>
			)}
			{task.dueDate && (
				<span
					title={isOverdue(task) ? 'Overdue' : 'Due date'}
					className={cx(
						'flex items-center gap-1.25 whitespace-nowrap',
						isOverdue(task) && 'font-medium text-overdue',
					)}
				>
					<Icon name="calendar" size={13} />
					{formatShortDate(task.dueDate)}
				</span>
			)}
			{duration !== null && (
				<span title="Duration (working days)" className="flex items-center gap-1 whitespace-nowrap">
					<Icon name="clock" size={13} />
					{duration}d
				</span>
			)}
		</span>
	);
}
