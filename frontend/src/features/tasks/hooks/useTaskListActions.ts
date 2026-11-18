import { cancelTask, createTask, deleteTask, restoreTask } from '../../../services/tasks';
import { Task } from '../../../types/models';
import { UNASSIGNED_FILTER } from './useTaskQuery';
import { OpenTask } from './useOpenTask';
import { ProjectTasks } from './useProjectTasks';

export interface TaskListActions {
	onCreate: (title: string, statusId?: string) => Promise<void>;
	onDelete: (taskId: string) => Promise<void>;
	onToggleCancel: (task: Task) => Promise<void>;
	onCloseTask: () => void;
}

interface TaskListContext {
	openTask: OpenTask;
	/** The member filter's selection; a single member becomes a new task's assignee. */
	assignees?: string[];
}

/** One selected member, but not Unassigned, is who a new task is for. */
export function getNewAssignee(assignees: string[]): string | undefined {
	return assignees.length === 1 && assignees[0] !== UNASSIGNED_FILTER ? assignees[0] : undefined;
}

/**
 * Creating or deleting changes the list, so it reloads. Cancelling updates only the open task,
 * so the modal stays open to allow Restore; closing it reloads the order and counts.
 */
export function useTaskListActions(
	projectId: string,
	token: string,
	data: ProjectTasks,
	{ openTask, assignees = [] }: TaskListContext,
): TaskListActions {
	return {
		onCreate: async (title, statusId) => {
			await createTask(token, projectId, {
				title,
				statusId,
				assigneeId: getNewAssignee(assignees),
			});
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
