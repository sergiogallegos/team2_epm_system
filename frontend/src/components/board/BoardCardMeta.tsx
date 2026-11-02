import { ReactNode } from 'react';
import { formatShortDate } from '../../types/display';
import { PRIORITY_LABELS, Task } from '../../types/models';
import { DueLabel, getDueLabel } from '../../types/taskBoard';
import { getLocalToday } from '../../types/workingDays';
import { Icon } from '../layout/Icon';
import { cx } from '../ui/cx';

const DUE_TONES: Record<DueLabel['tone'], string> = {
	overdue: 'font-medium text-overdue',
	soon: 'font-medium text-warning',
	normal: 'text-muted',
};

interface BoardCardMetaProps {
	task: Task;
}

/** Cards show only Low and High, since Medium is the normal case. */
export function BoardCardMeta({ task }: BoardCardMetaProps): ReactNode {
	const dueLabel = getDueLabel(task, getLocalToday());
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
				<span className="flex items-center gap-1.25 whitespace-nowrap">
					<Icon name="calendar" size={13} />
					{formatShortDate(task.dueDate)}
					{dueLabel && <span className={DUE_TONES[dueLabel.tone]}>· {dueLabel.text}</span>}
				</span>
			)}
			{task.estimatedHours !== null && (
				<span title="Estimation (hours)" className="flex items-center gap-1 whitespace-nowrap">
					<Icon name="clock" size={13} />
					{task.estimatedHours}h
				</span>
			)}
		</span>
	);
}
