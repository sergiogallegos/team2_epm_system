import { ReactNode } from 'react';
import { Task } from '../../../../types/models';
import { ScheduleDateInput } from './ScheduleDateInput';
import { ScheduleRow } from './ScheduleRow';

interface ScheduleDatesProps {
	task: Task;
	onChange: (startDate: string | null, dueDate: string | null) => void;
}

export function ScheduleDates({ task, onChange }: ScheduleDatesProps): ReactNode {
	return (
		<>
			<ScheduleRow label="Start">
				<ScheduleDateInput
					label="Start date"
					value={task.startDate}
					onCommit={(startDate) => onChange(startDate, task.dueDate)}
				/>
			</ScheduleRow>
			<ScheduleRow label="Due">
				<ScheduleDateInput
					label="Due date"
					value={task.dueDate}
					onCommit={(dueDate) => onChange(task.startDate, dueDate)}
				/>
			</ScheduleRow>
		</>
	);
}
