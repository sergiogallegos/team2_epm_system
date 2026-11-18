import { ReactNode } from 'react';
import { useSignedInSession } from '../../../context/useSession';
import { useTaskAutosave } from '../hooks/useTaskAutosave';
import { formatShortDate } from '../../../utils/display';
import { ProjectMember, Task, TaskStatusDefinition } from '../../../types/models';
import { countWorkingDays } from '../../../utils/workingDays';
import { cx } from '../../../utils/cx';
import { ProgressBar } from './ProgressBar';
import { TaskAssigneeCell } from './TaskAssigneeCell';
import { TaskDueDate } from './TaskDueDate';
import { TaskStatusControl } from './TaskStatusControl';

interface TaskRowProps {
	task: Task;
	assignee: ProjectMember | undefined;
	statuses: TaskStatusDefinition[];
	canEditStatus: boolean;
	canCancel: boolean;
	barColor: string | null;
	isOverdue: boolean;
	onOpen: () => void;
	onTaskChange: (task: Task) => void;
	onManageStatuses?: () => void;
}

/** One List row. The title is a button so the keyboard can open the task too. */
export function TaskRow(props: TaskRowProps): ReactNode {
	const { task, onTaskChange } = props;
	const { token } = useSignedInSession();
	const { onSave } = useTaskAutosave(task, token, onTaskChange);
	const duration = countWorkingDays(task.startDate, task.dueDate);
	const isCancelled = task.status === 'CANCELLED';
	const titleLook = isCancelled ? 'text-subtle line-through' : '';

	return (
		<div
			className="grid h-12 cursor-pointer grid-cols-task-list items-center border-t border-line-row pr-3 pl-2 hover:bg-surface max-md:flex max-md:h-auto max-md:flex-wrap max-md:gap-x-3 max-md:gap-y-1.5 max-md:py-3"
			onClick={props.onOpen}
		>
			<span className="text-center text-caption text-faint">{task.taskNumber}</span>
			<button className={cx('truncate pr-4 text-left font-medium max-md:w-full', titleLook)}>
				{task.title}
			</button>
			<TaskAssigneeCell fullName={props.assignee?.fullName ?? null} />
			<TaskStatusControl
				{...task}
				statuses={props.statuses}
				canEdit={props.canEditStatus && (props.canCancel || !isCancelled)}
				canCancel={props.canCancel}
				label={`Status of task ${task.taskNumber}`}
				onChange={(statusId) => onSave({ statusId })}
				onManageStatuses={props.onManageStatuses}
			/>
			<span className="text-ink-secondary">{formatShortDate(task.startDate)}</span>
			<TaskDueDate dueDate={task.dueDate} isOverdue={props.isOverdue} />
			<span className="text-ink-secondary tabular-nums">
				{duration === null ? '—' : `${duration}d`}
			</span>
			<ProgressBar progress={task.progress} isCancelled={isCancelled} color={props.barColor} />
		</div>
	);
}
