import { useEffect, useRef, useState } from 'react';
import { updateTask } from '../../../services/tasks';
import { Task, TaskStatusDefinition } from '../../../types/models';
import { getMoveMessage } from '../../board/taskBoard';
import { ProjectTasks } from './useProjectTasks';

const TOAST_MS = 4500;

export interface MoveToast {
	message: string;
	undoTo: Task | null;
}

export interface TaskMove {
	toast: MoveToast | null;
	onMove: (task: Task, statusId: string) => void;
	onUndo: () => void;
}

function useExpiringToast(): [MoveToast | null, (toast: MoveToast | null) => void] {
	const [toast, setToast] = useState<MoveToast | null>(null);

	useEffect(() => {
		if (!toast) return;

		const timer = setTimeout(() => setToast(null), TOAST_MS);

		return () => clearTimeout(timer);
	}, [toast]);

	return [toast, setToast];
}

/**
 * Moves a task at once and lets the server set its progress. Requests run in order, and a failure
 * reloads the list. Undo sends the old status and progress together, and is not offered when the
 * old status has since been turned off, because pickers and the server refuse it.
 */
export function useTaskMove(
	token: string,
	statuses: TaskStatusDefinition[],
	data: Pick<ProjectTasks, 'onRefresh' | 'onTaskChange'>,
): TaskMove {
	const [toast, setToast] = useExpiringToast();
	const queue = useRef<Promise<void>>(Promise.resolve());

	function enqueue(work: () => Promise<void>): void {
		queue.current = queue.current.then(work).catch(async (failure: Error) => {
			setToast({ message: failure.message, undoTo: null });
			await data.onRefresh().catch(() => undefined);
		});
	}

	function onMove(task: Task, statusId: string): void {
		const target = statuses.find((status) => status.id === statusId);

		if (!target || task.statusId === statusId) return;

		const canUndo = statuses.some((status) => status.id === task.statusId && status.isActive);
		setToast(null);
		data.onTaskChange({ ...task, statusId, status: target.category });
		enqueue(async () => {
			const saved = await updateTask(token, task.id, { statusId });
			data.onTaskChange(saved);
			setToast({
				message: getMoveMessage(task, target.name, saved.progress),
				undoTo: canUndo ? task : null,
			});
		});
	}

	function onUndo(): void {
		const task = toast?.undoTo;
		setToast(null);

		if (!task) return;

		const { statusId, progress } = task;
		data.onTaskChange(task);
		enqueue(async () =>
			data.onTaskChange(await updateTask(token, task.id, { statusId, progress })),
		);
	}

	return { toast, onMove, onUndo };
}
