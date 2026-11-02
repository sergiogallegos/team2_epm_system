import { createTask, deleteTask } from '../api/tasks';
import { OpenTask } from './useOpenTask';
import { ProjectTasks } from './useProjectTasks';

export interface TaskListActions {
	onCreate: (title: string) => Promise<void>;
	onDelete: (taskId: string) => Promise<void>;
}

/** Creating or deleting changes numbering and counts, so the list reloads from the server. */
export function useTaskListActions(
	projectId: string,
	token: string,
	data: ProjectTasks,
	openTask: OpenTask,
): TaskListActions {
	return {
		onCreate: async (title) => {
			await createTask(token, projectId, title);
			await data.onRefresh();
		},
		onDelete: async (taskId) => {
			await deleteTask(token, taskId);
			openTask.onClose();
			await data.onRefresh();
		},
	};
}
