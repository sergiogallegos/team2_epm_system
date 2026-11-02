import {
	createTaskStatus,
	deleteTaskStatus,
	moveTaskStatus,
	TaskStatusChanges,
	updateTaskStatus,
} from '../api/taskStatuses';
import { useAction } from './useAction';
import { TaskStatuses } from './useTaskStatuses';

const NEW_STATUS = { name: 'New status', category: 'IN_PROGRESS', color: '#7A8794' } as const;

export interface TaskStatusEditor {
	error: string;
	onAdd: () => void;
	onUpdate: (statusId: string, changes: TaskStatusChanges) => void;
	onMove: (statusId: string, direction: 'up' | 'down') => void;
	onDelete: (statusId: string) => void;
}

/** Every change saves at once and reloads, so the screen always shows what the server kept. */
export function useTaskStatusEditor(
	projectId: string,
	token: string,
	taskStatuses: TaskStatuses,
): TaskStatusEditor {
	const action = useAction();

	function save(change: () => Promise<unknown>): void {
		void action.run(async () => {
			await change();
			await taskStatuses.onRefresh();
		});
	}

	return {
		error: action.error,
		onAdd: () => save(() => createTaskStatus(token, projectId, NEW_STATUS)),
		onUpdate: (statusId, changes) => save(() => updateTaskStatus(token, statusId, changes)),
		onMove: (statusId, direction) => save(() => moveTaskStatus(token, statusId, direction)),
		onDelete: (statusId) => save(() => deleteTaskStatus(token, statusId)),
	};
}
