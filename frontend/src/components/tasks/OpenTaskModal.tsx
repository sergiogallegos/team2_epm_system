import { ReactNode } from 'react';
import { OpenTask } from '../../hooks/useOpenTask';
import { TaskListActions } from '../../hooks/useTaskListActions';
import { ProjectMember, ProjectSummary, Task, TaskStatusDefinition } from '../../types/models';
import { TaskDetailsModal } from './modal/TaskDetailsModal';

interface OpenTaskModalProps {
	openTask: OpenTask;
	actions: TaskListActions;
	project: ProjectSummary;
	members: ProjectMember[];
	statuses: TaskStatusDefinition[];
	onTaskChange: (task: Task) => void;
}

/** Renders the Task modal for whichever task is open in the list. */
export function OpenTaskModal(props: OpenTaskModalProps): ReactNode {
	const { openTask, actions, project, members, statuses } = props;
	const { task } = openTask;

	if (!task) return null;

	return (
		<TaskDetailsModal
			key={task.id}
			{...{ task, project, members, statuses }}
			onPrevious={openTask.onPrevious}
			onNext={openTask.onNext}
			onTaskChange={props.onTaskChange}
			onToggleCancel={() => actions.onToggleCancel(task)}
			onDelete={() => actions.onDelete(task.id)}
			onClose={actions.onCloseTask}
		/>
	);
}
