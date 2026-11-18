import { useState } from 'react';
import {
	createTaskStatus,
	deleteTaskStatus,
	moveTaskStatus,
	TaskStatusChanges,
	updateTaskStatus,
} from '../../../services/taskStatuses';
import { useAction } from '../../../hooks/useAction';
import { TaskStatuses } from '../../tasks/hooks/useTaskStatuses';

const NEW_STATUS = { name: 'New status', category: 'IN_PROGRESS', color: '#7A8794' } as const;

export interface TaskStatusEditor {
	error: string;
	getRowError: (statusId: string) => string;
	onAdd: () => void;
	onUpdate: (statusId: string, changes: TaskStatusChanges) => void;
	onMove: (statusId: string, direction: 'up' | 'down') => void;
	onDelete: (statusId: string) => void;
}

/**
 * Every change saves at once and reloads, so the screen always shows what the server kept. The
 * server owns the rules, and a refusal appears on the row it belongs to.
 */
export function useTaskStatusEditor(
	projectId: string,
	token: string,
	taskStatuses: TaskStatuses,
): TaskStatusEditor {
	const action = useAction();
	const [rowError, setRowError] = useState({ statusId: '', message: '' });

	function saveRow(statusId: string, change: () => Promise<unknown>): void {
		setRowError({ statusId: '', message: '' });
		change()
			.then(taskStatuses.onRefresh)
			.catch((failure: Error) => setRowError({ statusId, message: failure.message }));
	}

	return {
		error: action.error,
		getRowError: (statusId) => (rowError.statusId === statusId ? rowError.message : ''),
		onAdd: () =>
			void action.run(async () => {
				await createTaskStatus(token, projectId, NEW_STATUS);
				await taskStatuses.onRefresh();
			}),
		onUpdate: (id, changes) => saveRow(id, () => updateTaskStatus(token, id, changes)),
		onMove: (id, direction) => saveRow(id, () => moveTaskStatus(token, id, direction)),
		onDelete: (id) => saveRow(id, () => deleteTaskStatus(token, id)),
	};
}
