import { ReactNode } from 'react';
import { ProjectMember, Task, TaskChanges, TaskStatusDefinition } from '../../../../types/models';
import { TaskStatusControl } from '../TaskStatusControl';
import { AssigneeField } from './AssigneeField';
import { PriorityField } from './PriorityField';

interface TaskFieldRowProps {
	task: Task;
	members: ProjectMember[];
	statuses: TaskStatusDefinition[];
	currentUserId: string;
	canEdit: boolean;
	onSave: (changes: TaskChanges) => void;
}

/** Assignee, status, and priority. Locked fields show a lock icon and plain text. */
export function TaskFieldRow(props: TaskFieldRowProps): ReactNode {
	const { task, canEdit, onSave } = props;

	return (
		<div className="flex flex-wrap items-center gap-5 pb-4">
			<AssigneeField
				assigneeId={task.assigneeId}
				members={props.members}
				currentUserId={props.currentUserId}
				canEdit={canEdit}
				onChange={(assigneeId) => onSave({ assigneeId })}
			/>
			<div className="flex items-center gap-2">
				<span className="text-caption text-ink-secondary" aria-hidden="true">
					Status
				</span>
				<TaskStatusControl
					status={task.status}
					statusId={task.statusId}
					statuses={props.statuses}
					canEdit={canEdit}
					canCancel={canEdit}
					label="Status"
					onChange={(statusId) => onSave({ statusId })}
				/>
			</div>
			<PriorityField
				priority={task.priority}
				canEdit={canEdit}
				onChange={(priority) => onSave({ priority })}
			/>
		</div>
	);
}
