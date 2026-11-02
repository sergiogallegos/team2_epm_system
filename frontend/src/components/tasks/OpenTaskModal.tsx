import { ReactNode } from 'react';
import { OpenTask } from '../../hooks/useOpenTask';
import { TaskListActions } from '../../hooks/useTaskListActions';
import { TaskMove } from '../../hooks/useTaskMove';
import { ProjectMember, ProjectSummary, Task, TaskStatusDefinition } from '../../types/models';
import { TaskDetailsModal } from './modal/TaskDetailsModal';
import { MoveToastMessage } from './MoveToastMessage';

interface OpenTaskModalProps {
	openTask: OpenTask;
	actions: TaskListActions;
	move: TaskMove;
	project: ProjectSummary;
	members: ProjectMember[];
	statuses: TaskStatusDefinition[];
	onTaskChange: (task: Task) => void;
}

/** The Task modal for whichever task is open, and the toast for moves made anywhere on the tab. */
export function OpenTaskModal(props: OpenTaskModalProps): ReactNode {
	const { openTask, actions, move, project, members, statuses } = props;
	const { task } = openTask;

	return (
		<>
			{task && (
				<TaskDetailsModal
					key={task.id}
					{...{ task, project, members, statuses }}
					onPrevious={openTask.onPrevious}
					onNext={openTask.onNext}
					onTaskChange={props.onTaskChange}
					onMove={(statusId) => move.onMove(task, statusId)}
					onToggleCancel={() => actions.onToggleCancel(task)}
					onDelete={() => actions.onDelete(task.id)}
					onClose={actions.onCloseTask}
				/>
			)}
			<MoveToastMessage move={move} />
		</>
	);
}
