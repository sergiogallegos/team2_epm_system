import { ReactNode } from 'react';
import { formatShortDate } from '../../../../utils/display';
import { Task } from '../../../../types/models';
import { countWorkingDays } from '../../../../utils/workingDays';
import { Icon } from '../../../../components/common/Icon';
import { ScheduleRow } from './ScheduleRow';

interface TaskScheduleSummaryProps {
	task: Task;
}

/** The read-only schedule shown to Members. */
export function TaskScheduleSummary({ task }: TaskScheduleSummaryProps): ReactNode {
	const duration = countWorkingDays(task.startDate, task.dueDate);
	const hours = task.estimatedHours;

	return (
		<div className="flex flex-col gap-3.5">
			<span className="flex items-center gap-1.5 font-semibold">
				Schedule <Icon name="lock" size={13} />
			</span>
			<ScheduleRow label="Start">
				<strong className="font-semibold">{formatShortDate(task.startDate)}</strong>
			</ScheduleRow>
			<ScheduleRow label="Due">
				<strong className="font-semibold">{formatShortDate(task.dueDate)}</strong>
			</ScheduleRow>
			<ScheduleRow label="Duration">
				<strong className="font-semibold">
					{duration === null ? '—' : `${duration} working days`}
				</strong>
			</ScheduleRow>
			<ScheduleRow label="Estimation">
				<strong className="font-semibold">{hours === null ? '—' : `${hours} hours`}</strong>
			</ScheduleRow>
			<p className="text-xs text-muted">
				Only Owners and Managers can change dates, assignee and priority.
			</p>
		</div>
	);
}
