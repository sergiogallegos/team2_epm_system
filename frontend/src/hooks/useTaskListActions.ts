import { cancelTask, createTask, deleteTask, restoreTask } from '../api/tasks';
import { Task } from '../types/models';
import { OpenTask } from './useOpenTask';
import { ProjectTasks } from './useProjectTasks';

export interface TaskListActions {
	onCreate: (title: string, statusId?: string) => Promise<void>;
	onDelete: (taskId: string) => Promise<void>;
	onToggleCancel: (task: Task) => Promise<void>;
	onCloseTask: () => void;
}

/**
 * Creating or deleting changes the list, so it reloads. Cancelling updates only the open task,
 * so the modal stays open to allow Restore; closing it reloads the order and counts.
 */
export function useTaskListActions(
	projectId: string,
	token: string,
	data: ProjectTasks,
	openTask: OpenTask,
): TaskListActions {
	return {
		onCreate: async (title, statusId) => {
			await createTask(token, projectId, title, statusId);
			await data.onRefresh();
		},
		onDelete: async (taskId) => {
			await deleteTask(token, taskId);
			openTask.onClose();
			await data.onRefresh();
		},
		onToggleCancel: async (task) => {
			const change = task.status === 'CANCELLED' ? restoreTask : cancelTask;
			data.onTaskChange(await change(token, task.id));
		},
		onCloseTask: () => {
			openTask.onClose();
			void data.onRefresh().catch(() => undefined);
		},
	};
}
