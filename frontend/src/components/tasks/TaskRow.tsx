import { ReactNode } from 'react';
import { useSignedInSession } from '../../hooks/useSession';
import { useTaskAutosave } from '../../hooks/useTaskAutosave';
import { formatShortDate } from '../../types/display';
import { ProjectMember, Task } from '../../types/models';
import { countWorkingDays } from '../../types/workingDays';
import { AssigneeAvatar } from './AssigneeAvatar';
import { ProgressBar } from './ProgressBar';
import { TaskDueDate } from './TaskDueDate';
import { TaskStatusControl } from './TaskStatusControl';

interface TaskRowProps {
	task: Task;
	assignee: ProjectMember | undefined;
	canEditStatus: boolean;
	isOverdue: boolean;
	onOpen: () => void;
	onTaskChange: (task: Task) => void;
}

/** One List row. The title is a button so the keyboard can open the task too. */
export function TaskRow(props: TaskRowProps): ReactNode {
	const { task, onTaskChange } = props;
	const { token } = useSignedInSession();
	const { onSave } = useTaskAutosave(task, token, onTaskChange);
	const duration = countWorkingDays(task.startDate, task.dueDate);
	const assigneeName = props.assignee?.fullName ?? null;

	return (
		<div
			className="grid h-12 cursor-pointer grid-cols-task-list items-center border-t border-line-row pr-3 pl-2 hover:bg-surface max-md:flex max-md:h-auto max-md:flex-wrap max-md:gap-x-3 max-md:gap-y-1.5 max-md:py-3"
			onClick={props.onOpen}
		>
			<span className="text-center text-caption text-faint">{task.taskNumber}</span>
			<button className="truncate pr-4 text-left font-medium max-md:w-full">{task.title}</button>
			<span className="flex min-w-0 items-center gap-2">
				<AssigneeAvatar fullName={assigneeName} />
				<span className={assigneeName ? 'truncate' : 'truncate text-muted'}>
					{assigneeName ?? 'Unassigned'}
				</span>
			</span>
			<TaskStatusControl
				status={task.status}
				canEdit={props.canEditStatus}
				label={`Status of task ${task.taskNumber}`}
				onChange={(status) => onSave({ status })}
			/>
			<span className="text-ink-secondary">{formatShortDate(task.startDate)}</span>
			<TaskDueDate dueDate={task.dueDate} isOverdue={props.isOverdue} />
			<span className="text-ink-secondary tabular-nums">
				{duration === null ? '—' : `${duration}d`}
			</span>
			<ProgressBar progress={task.progress} />
		</div>
	);
}
