import { ReactNode } from 'react';
import { getProjectPermissions } from '../../../projects/hooks/useProjectPermissions';
import { useSignedInSession } from '../../../../context/useSession';
import { useTaskAutosave } from '../../hooks/useTaskAutosave';
import {
	ProjectMember,
	ProjectSummary,
	Task,
	TaskStatusDefinition,
} from '../../../../types/models';
import { ModalShell } from '../../../../components/common/ModalShell';
import { TaskModalBody } from './TaskModalBody';
import { TaskModalFooter } from './TaskModalFooter';
import { TaskModalHeader } from './TaskModalHeader';
import { TaskModalTop } from './TaskModalTop';

interface TaskDetailsModalProps {
	task: Task;
	project: ProjectSummary;
	members: ProjectMember[];
	statuses: TaskStatusDefinition[];
	onPrevious: (() => void) | null;
	onNext: (() => void) | null;
	onTaskChange: (task: Task) => void;
	onToggleCancel: () => Promise<void>;
	onDelete: () => Promise<void>;
	onClose: () => void;
}

/** The same modal opens from List and Board. Any member edits; only management deletes. */
export function TaskDetailsModal(props: TaskDetailsModalProps): ReactNode {
	const { task, onPrevious, onNext, onClose } = props;
	const { actor, token } = useSignedInSession();
	const { myRole, status } = props.project;
	const permissions = getProjectPermissions(actor, myRole, status);
	const { canManage, canEditTasks: canEdit, isReadOnly } = permissions;
	const isCancelled = task.status === 'CANCELLED';
	const autosave = useTaskAutosave(task, token, props.onTaskChange);

	return (
		<ModalShell
			label={`Task ${task.taskNumber}`}
			className="flex h-185 max-w-265 flex-col rounded-dialog"
			onClose={onClose}
		>
			<div className="flex flex-col gap-3 px-5 pt-4">
				<TaskModalHeader
					projectName={props.project.name}
					taskNumber={task.taskNumber}
					saveState={autosave.saveState}
					roleChip={isReadOnly ? 'Read-only' : null}
					{...{ onPrevious, onNext, onClose }}
				/>
				<TaskModalTop
					{...{ task, canEdit, isReadOnly, autosave }}
					members={props.members}
					statuses={props.statuses}
					currentUserId={actor.userId}
				/>
			</div>
			<TaskModalBody {...{ task, canEdit, autosave }} />
			<TaskModalFooter {...props} {...{ canManage, canEdit, isCancelled, isReadOnly }} />
		</ModalShell>
	);
}
