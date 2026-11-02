import { useCallback, useEffect, useState } from 'react';
import { getOpenTaskCounts, listAllTasks } from '../api/tasks';
import { OpenTaskCount, Task } from '../types/models';

export interface ProjectTasks {
	tasks: Task[];
	openCounts: OpenTaskCount[];
	isLoading: boolean;
	error: string;
	onRefresh: () => Promise<void>;
	onTaskChange: (task: Task) => void;
}

export interface ProjectTaskRequest {
	query: string;
	revision: number;
}

/** A project's tasks. A new status revision reloads them, because status changes can move tasks. */
export function useProjectTasks(
	projectId: string,
	token: string,
	{ query, revision }: ProjectTaskRequest,
): ProjectTasks {
	const [tasks, setTasks] = useState<Task[]>([]);
	const [openCounts, setOpenCounts] = useState<OpenTaskCount[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState('');
	const load = useCallback(
		() => Promise.all([listAllTasks(token, projectId, query), getOpenTaskCounts(token, projectId)]),
		// eslint-disable-next-line react-hooks/exhaustive-deps -- the revision forces a reload.
		[token, projectId, query, revision],
	);

	useEffect(() => {
		let isActive = true;
		load()
			.then(([loadedTasks, counts]) => {
				if (isActive) {
					setTasks(loadedTasks);
					setOpenCounts(counts);
				}
			})
			.catch((failure: Error) => isActive && setError(failure.message))
			.finally(() => isActive && setIsLoading(false));

		return () => {
			isActive = false;
		};
	}, [load]);

	const onRefresh = useCallback(async (): Promise<void> => {
		const [loadedTasks, counts] = await load();
		setTasks(loadedTasks);
		setOpenCounts(counts);
		setError('');
	}, [load]);
	const onTaskChange = useCallback((task: Task): void => {
		setTasks((current) => current.map((item) => (item.id === task.id ? task : item)));
	}, []);

	return { tasks, openCounts, isLoading, error, onRefresh, onTaskChange };
}
