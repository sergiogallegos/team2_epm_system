import { ReactNode } from 'react';
import { getProjectPermissions } from '../../../hooks/useProjectPermissions';
import { useSignedInSession } from '../../../hooks/useSession';
import { useTaskAutosave } from '../../../hooks/useTaskAutosave';
import { ProjectMember, ProjectSummary, Task } from '../../../types/models';
import { ModalShell } from '../../ModalShell';
import { TaskModalBody } from './TaskModalBody';
import { TaskModalFooter } from './TaskModalFooter';
import { TaskModalHeader } from './TaskModalHeader';
import { TaskModalTop } from './TaskModalTop';

interface TaskDetailsModalProps {
	task: Task;
	project: ProjectSummary;
	members: ProjectMember[];
	onPrevious: (() => void) | null;
	onNext: (() => void) | null;
	onTaskChange: (task: Task) => void;
	onDelete: () => Promise<void>;
	onClose: () => void;
}

function getRoleChip(canManage: boolean, canEditOwnWork: boolean): string | null {
	if (canManage) return null;

	return canEditOwnWork ? 'Member · can update' : 'Member · view only';
}

/** The same modal opens from List and Board. Controls follow the viewer's project role. */
export function TaskDetailsModal(props: TaskDetailsModalProps): ReactNode {
	const { task, onPrevious, onNext, onClose } = props;
	const { actor, token } = useSignedInSession();
	const { canManage, canEditTaskStatus } = getProjectPermissions(actor, props.project.myRole);
	const canEditOwnWork = canEditTaskStatus(task.assigneeId);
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
					roleChip={getRoleChip(canManage, canEditOwnWork)}
					{...{ onPrevious, onNext, onClose }}
				/>
				<TaskModalTop
					task={task}
					members={props.members}
					currentUserId={actor.userId}
					canManage={canManage}
					canEditOwnWork={canEditOwnWork}
					autosave={autosave}
				/>
			</div>
			<TaskModalBody
				task={task}
				canManage={canManage}
				canEditProgress={canEditOwnWork}
				autosave={autosave}
			/>
			<TaskModalFooter canManage={canManage} onDelete={props.onDelete} />
		</ModalShell>
	);
}
