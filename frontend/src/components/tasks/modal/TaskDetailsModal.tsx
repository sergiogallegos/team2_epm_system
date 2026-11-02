import { ReactNode } from 'react';
import { getProjectPermissions } from '../../../hooks/useProjectPermissions';
import { useSignedInSession } from '../../../hooks/useSession';
import { useTaskAutosave } from '../../../hooks/useTaskAutosave';
import { ProjectMember, ProjectSummary, Task, TaskStatusDefinition } from '../../../types/models';
import { ModalShell } from '../../ModalShell';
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
	onMove: (statusId: string) => void;
	onToggleCancel: () => Promise<void>;
	onDelete: () => Promise<void>;
	onClose: () => void;
}

function getRoleChip(
	canManage: boolean,
	canEditOwnWork: boolean,
	isReadOnly: boolean,
): string | null {
	if (isReadOnly) return 'Read-only';

	if (canManage) return null;

	return canEditOwnWork ? 'Member · can update' : 'Member · view only';
}

/** The same modal opens from List and Board. Controls follow the viewer's project role. */
export function TaskDetailsModal(props: TaskDetailsModalProps): ReactNode {
	const { task, onPrevious, onNext, onClose } = props;
	const { actor, token } = useSignedInSession();
	const { myRole, status } = props.project;
	const { canManage, canEditTaskStatus, isReadOnly } = getProjectPermissions(actor, myRole, status);
	const isCancelled = task.status === 'CANCELLED';
	const canEditOwnWork = canManage || (canEditTaskStatus(task.assigneeId) && !isCancelled);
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
					roleChip={getRoleChip(canManage, canEditOwnWork, isReadOnly)}
					{...{ onPrevious, onNext, onClose }}
				/>
				<TaskModalTop
					{...{ task, canManage, canEditOwnWork, isReadOnly, autosave }}
					members={props.members}
					statuses={props.statuses}
					currentUserId={actor.userId}
				/>
			</div>
			<TaskModalBody {...{ task, canManage, autosave }} canEditProgress={canEditOwnWork} />
			<TaskModalFooter
				{...props}
				{...{ canManage, isCancelled, isReadOnly }}
				statusId={task.statusId}
				canMove={canEditOwnWork && !isCancelled}
			/>
		</ModalShell>
	);
}
