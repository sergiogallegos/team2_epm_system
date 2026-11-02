import { ReactNode } from 'react';
import { TaskAutosave } from '../../../hooks/useTaskAutosave';
import { ProjectMember, Task } from '../../../types/models';
import { ErrorMessage } from '../../ui/ErrorMessage';
import { MemberNotice } from './MemberNotice';
import { TaskFieldRow } from './TaskFieldRow';
import { TaskTitle } from './TaskTitle';

interface TaskModalTopProps {
	task: Task;
	members: ProjectMember[];
	currentUserId: string;
	canManage: boolean;
	canEditOwnWork: boolean;
	autosave: TaskAutosave;
}

/** Title, the main fields, and any notice or save error. */
export function TaskModalTop(props: TaskModalTopProps): ReactNode {
	const { task, members, canManage, canEditOwnWork, autosave } = props;
	const assignee = members.find((member) => member.id === task.assigneeId);

	return (
		<>
			<TaskTitle
				key={task.title}
				taskNumber={task.taskNumber}
				title={task.title}
				status={task.status}
				canEdit={canManage}
				onSave={(title) => autosave.onSave({ title })}
			/>
			<TaskFieldRow
				task={task}
				members={members}
				currentUserId={props.currentUserId}
				canManage={canManage}
				canEditStatus={canEditOwnWork}
				onSave={autosave.onSave}
			/>
			{!canManage && <MemberNotice canEdit={canEditOwnWork} assigneeName={assignee?.fullName} />}
			{autosave.error && <ErrorMessage>{autosave.error}</ErrorMessage>}
		</>
	);
}
