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

/** A project's tasks for the current query. Refreshing keeps showing the previous rows. */
export function useProjectTasks(projectId: string, token: string, query: string): ProjectTasks {
	const [tasks, setTasks] = useState<Task[]>([]);
	const [openCounts, setOpenCounts] = useState<OpenTaskCount[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState('');
	const load = useCallback(
		() => Promise.all([listAllTasks(token, projectId, query), getOpenTaskCounts(token, projectId)]),
		[token, projectId, query],
	);

	useEffect(() => {
		let isActive = true;
		load()
			.then(([loadedTasks, counts]) => {
				if (!isActive) return;

				setTasks(loadedTasks);
				setOpenCounts(counts);
				setError('');
			})
			.catch((failure: Error) => {
				if (isActive) setError(failure.message);
			})
			.finally(() => {
				if (isActive) setIsLoading(false);
			});

		return () => {
			isActive = false;
		};
	}, [load]);

	const onRefresh = useCallback(async (): Promise<void> => {
		const [loadedTasks, counts] = await load();
		setTasks(loadedTasks);
		setOpenCounts(counts);
	}, [load]);
	const onTaskChange = useCallback((task: Task): void => {
		setTasks((current) => current.map((item) => (item.id === task.id ? task : item)));
	}, []);

	return { tasks, openCounts, isLoading, error, onRefresh, onTaskChange };
}
