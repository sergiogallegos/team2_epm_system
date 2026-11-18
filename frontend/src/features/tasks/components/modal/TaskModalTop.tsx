import { ReactNode } from 'react';
import { TaskAutosave } from '../../hooks/useTaskAutosave';
import { ProjectMember, Task, TaskStatusDefinition } from '../../../../types/models';
import { ErrorMessage } from '../../../../components/common/ErrorMessage';
import { ReadOnlyNotice } from './ReadOnlyNotice';
import { TaskFieldRow } from './TaskFieldRow';
import { TaskTitle } from './TaskTitle';

interface TaskModalTopProps {
	task: Task;
	members: ProjectMember[];
	statuses: TaskStatusDefinition[];
	currentUserId: string;
	canEdit: boolean;
	isReadOnly: boolean;
	autosave: TaskAutosave;
}

/** Title, the main fields, and any notice or save error. */
export function TaskModalTop(props: TaskModalTopProps): ReactNode {
	const { task, members, statuses, canEdit, autosave } = props;
	const isCancelled = task.status === 'CANCELLED';

	return (
		<>
			<TaskTitle
				key={task.title}
				taskNumber={task.taskNumber}
				title={task.title}
				statusColor={statuses.find((status) => status.id === task.statusId)?.color}
				isCancelled={isCancelled}
				canEdit={canEdit}
				onSave={(title) => autosave.onSave({ title })}
			/>
			<TaskFieldRow
				task={task}
				members={members}
				statuses={statuses}
				currentUserId={props.currentUserId}
				canEdit={canEdit}
				onSave={autosave.onSave}
			/>
			{props.isReadOnly && <ReadOnlyNotice />}
			{autosave.error && <ErrorMessage>{autosave.error}</ErrorMessage>}
		</>
	);
}
