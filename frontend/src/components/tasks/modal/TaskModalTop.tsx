import { ReactNode } from 'react';
import { TaskAutosave } from '../../../hooks/useTaskAutosave';
import { ProjectMember, Task, TaskStatusDefinition } from '../../../types/models';
import { ErrorMessage } from '../../ui/ErrorMessage';
import { MemberNotice } from './MemberNotice';
import { TaskFieldRow } from './TaskFieldRow';
import { TaskTitle } from './TaskTitle';

interface TaskModalTopProps {
	task: Task;
	members: ProjectMember[];
	statuses: TaskStatusDefinition[];
	currentUserId: string;
	canManage: boolean;
	canEditOwnWork: boolean;
	isReadOnly: boolean;
	autosave: TaskAutosave;
}

/** Title, the main fields, and any notice or save error. */
export function TaskModalTop(props: TaskModalTopProps): ReactNode {
	const { task, members, statuses, canManage, canEditOwnWork, autosave } = props;
	const assignee = members.find((member) => member.id === task.assigneeId);
	const isCancelled = task.status === 'CANCELLED';

	return (
		<>
			<TaskTitle
				key={task.title}
				taskNumber={task.taskNumber}
				title={task.title}
				statusColor={statuses.find((status) => status.id === task.statusId)?.color}
				isCancelled={isCancelled}
				canEdit={canManage}
				onSave={(title) => autosave.onSave({ title })}
			/>
			<TaskFieldRow
				task={task}
				members={members}
				statuses={statuses}
				currentUserId={props.currentUserId}
				canManage={canManage}
				canEditStatus={canEditOwnWork && !isCancelled}
				onSave={autosave.onSave}
			/>
			{!canManage && (
				<MemberNotice
					canEdit={canEditOwnWork}
					isReadOnly={props.isReadOnly}
					assigneeName={assignee?.fullName}
				/>
			)}
			{autosave.error && <ErrorMessage>{autosave.error}</ErrorMessage>}
		</>
	);
}
