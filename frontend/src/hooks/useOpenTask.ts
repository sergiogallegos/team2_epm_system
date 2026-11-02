import { useCallback, useState } from 'react';
import { Task } from '../types/models';

export interface OpenTask {
	task: Task | undefined;
	onOpen: (taskId: string) => void;
	onPrevious: (() => void) | null;
	onNext: (() => void) | null;
	onClose: () => void;
}

/** Which task the modal shows. Previous and next follow the list's current order. */
export function useOpenTask(tasks: Task[]): OpenTask {
	const [taskId, setTaskId] = useState<string | null>(null);
	const index = tasks.findIndex((task) => task.id === taskId);
	const previous = index > 0 ? tasks[index - 1] : undefined;
	const next = index >= 0 ? tasks[index + 1] : undefined;
	const onClose = useCallback(() => setTaskId(null), []);

	return {
		task: tasks[index],
		onOpen: setTaskId,
		onPrevious: previous ? () => setTaskId(previous.id) : null,
		onNext: next ? () => setTaskId(next.id) : null,
		onClose,
	};
}
