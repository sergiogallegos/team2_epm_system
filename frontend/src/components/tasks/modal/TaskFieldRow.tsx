import { ReactNode } from 'react';
import { ProjectMember, Task, TaskChanges } from '../../../types/models';
import { TaskStatusControl } from '../TaskStatusControl';
import { AssigneeField } from './AssigneeField';
import { PriorityField } from './PriorityField';

interface TaskFieldRowProps {
	task: Task;
	members: ProjectMember[];
	currentUserId: string;
	canManage: boolean;
	canEditStatus: boolean;
	onSave: (changes: TaskChanges) => void;
}

/** Assignee, status, and priority. Locked fields show a lock icon and plain text. */
export function TaskFieldRow(props: TaskFieldRowProps): ReactNode {
	const { task, canManage, onSave } = props;

	return (
		<div className="flex flex-wrap items-center gap-5 pb-4">
			<AssigneeField
				assigneeId={task.assigneeId}
				members={props.members}
				currentUserId={props.currentUserId}
				canEdit={canManage}
				onChange={(assigneeId) => onSave({ assigneeId })}
			/>
			<label className="flex items-center gap-2">
				<span className="text-caption text-ink-secondary">Status</span>
				<TaskStatusControl
					status={task.status}
					canEdit={props.canEditStatus}
					label="Status"
					onChange={(status) => onSave({ status })}
				/>
			</label>
			<PriorityField
				priority={task.priority}
				canEdit={canManage}
				onChange={(priority) => onSave({ priority })}
			/>
		</div>
	);
}
