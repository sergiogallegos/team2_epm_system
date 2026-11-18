import { useCallback, useRef, useState } from 'react';
import { updateTask } from '../../../services/tasks';
import { Task, TaskChanges } from '../../../types/models';

export type SaveState = 'saved' | 'saving' | 'error';

export interface TaskAutosave {
	saveState: SaveState;
	error: string;
	onSave: (changes: TaskChanges) => void;
	onShowError: (message: string) => void;
}

/**
 * Saves one change at a time, so the server applies edits in the order they were made.
 * The screen updates at once; only the last response replaces it, so a slower earlier reply
 * cannot undo a newer edit. A failure restores the server's last confirmed task.
 */
export function useTaskAutosave(
	task: Task,
	token: string,
	onTaskChange: (task: Task) => void,
): TaskAutosave {
	const [saveState, setSaveState] = useState<SaveState>('saved');
	const [error, setError] = useState('');
	const queue = useRef<Promise<void>>(Promise.resolve());
	const pendingCount = useRef(0);
	const confirmed = useRef(task);
	const latest = useRef(task);
	latest.current = task;

	const onSave = useCallback(
		(changes: TaskChanges): void => {
			if (pendingCount.current === 0) confirmed.current = latest.current;

			pendingCount.current += 1;
			setSaveState('saving');
			setError('');
			onTaskChange({ ...latest.current, ...changes });
			queue.current = queue.current.then(async () => {
				try {
					confirmed.current = await updateTask(token, latest.current.id, changes);
				} catch (failure: unknown) {
					setError(failure instanceof Error ? failure.message : 'Could not save this change.');
					setSaveState('error');
				}

				pendingCount.current -= 1;

				if (pendingCount.current > 0) return;

				onTaskChange(confirmed.current);
				setSaveState((state) => (state === 'error' ? state : 'saved'));
			});
		},
		[token, onTaskChange],
	);
	const onShowError = useCallback((message: string): void => {
		setError(message);
		setSaveState('error');
	}, []);

	return { saveState, error, onSave, onShowError };
}
