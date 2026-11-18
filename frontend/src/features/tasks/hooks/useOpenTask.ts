import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Task } from '../../../types/models';

export interface OpenTask {
	task: Task | undefined;
	onOpen: (taskId: string) => void;
	onPrevious: (() => void) | null;
	onNext: (() => void) | null;
	onClose: () => void;
}

/**
 * Which task the modal shows. Previous and next follow the list's current order. A link from My work
 * can name a task to open as soon as it loads.
 */
export function useOpenTask(tasks: Task[]): OpenTask {
	const [taskId, setTaskId] = useState<string | null>(null);
	const index = tasks.findIndex((task) => task.id === taskId);
	const previous = index > 0 ? tasks[index - 1] : undefined;
	const next = index >= 0 ? tasks[index + 1] : undefined;
	const onClose = useCallback(() => setTaskId(null), []);
	useOpenTaskFromState(tasks, setTaskId);

	return {
		task: tasks[index],
		onOpen: setTaskId,
		onPrevious: previous ? () => setTaskId(previous.id) : null,
		onNext: next ? () => setTaskId(next.id) : null,
		onClose,
	};
}

/** Navigation state that opens a task once its List has loaded, as My work does. */
export const OPEN_TASK_STATE = (taskId: string): { openTaskId: string } => ({ openTaskId: taskId });

function getOpenTaskId(state: unknown): string | null {
	if (typeof state !== 'object' || state === null || !('openTaskId' in state)) return null;

	return typeof state.openTaskId === 'string' ? state.openTaskId : null;
}

/** Opens the task named in the navigation state once, then clears it so Back doesn't reopen it. */
function useOpenTaskFromState(tasks: Task[], onOpen: (taskId: string) => void): void {
	const location = useLocation();
	const navigate = useNavigate();
	const taskId = getOpenTaskId(location.state);
	const isLoaded = tasks.some((task) => task.id === taskId);

	useEffect(() => {
		if (!taskId || !isLoaded) return;

		onOpen(taskId);
		void navigate(location.pathname + location.search, { replace: true, state: null });
	}, [taskId, isLoaded, onOpen, navigate, location.pathname, location.search]);
}
