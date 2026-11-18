import { ReactNode } from 'react';
import { Task, TaskChanges } from '../../../../types/models';
import { addWorkingDays, countWorkingDays, getLocalToday } from '../../../../utils/workingDays';
import { ScheduleDates } from './ScheduleDates';
import { ScheduleNumberInput } from './ScheduleNumberInput';
import { ScheduleRow } from './ScheduleRow';

const DATE_ORDER_ERROR = 'Due date must be on or after the start date.';

interface TaskScheduleProps {
	task: Task;
	onSave: (changes: TaskChanges) => void;
	onError: (message: string) => void;
}

/** A duration moves the due date, starting today when the task has no start date yet. */
function getDurationChanges(task: Task, days: number | null): TaskChanges | null {
	if (days === null || days < 1) return null;

	const startDate = task.startDate ?? getLocalToday();

	return { startDate, dueDate: addWorkingDays(startDate, Math.round(days)) };
}

/** Editable dates, duration, and estimate. */
export function TaskSchedule({ task, onSave, onError }: TaskScheduleProps): ReactNode {
	function saveDates(startDate: string | null, dueDate: string | null): void {
		if (startDate && dueDate && dueDate < startDate) onError(DATE_ORDER_ERROR);
		else onSave({ startDate, dueDate });
	}

	function saveDuration(days: number | null): void {
		const changes = getDurationChanges(task, days);

		if (changes) onSave(changes);
	}

	return (
		<div className="flex flex-col gap-3.5">
			<span className="font-semibold">Schedule</span>
			<ScheduleDates task={task} onChange={saveDates} />
			<ScheduleRow label="Duration">
				<ScheduleNumberInput
					label="Duration"
					unit="working days"
					value={countWorkingDays(task.startDate, task.dueDate)}
					onCommit={saveDuration}
				/>
			</ScheduleRow>
			<ScheduleRow label="Estimation">
				<ScheduleNumberInput
					label="Estimation"
					unit="hours"
					value={task.estimatedHours}
					onCommit={(estimatedHours) => onSave({ estimatedHours })}
				/>
			</ScheduleRow>
			<p className="text-xs text-muted">Changing the duration moves the due date.</p>
		</div>
	);
}
