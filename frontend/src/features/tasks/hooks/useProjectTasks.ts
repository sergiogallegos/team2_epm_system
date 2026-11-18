import { useCallback, useState } from 'react';
import { listAllTasks } from '../../../services/tasks';
import { OpenTaskCount, Task } from '../../../types/models';
import { useLoad } from '../../../hooks/useLoad';
import { useProfileName } from '../../../context/useSession';
import { useTaskCounts } from './useTaskCounts';

const NO_TASKS: Task[] = [];

export interface ProjectTasks {
	tasks: Task[];
	taskCounts: OpenTaskCount[];
	isLoading: boolean;
	error: string;
	onRefresh: () => Promise<void>;
	onTaskChange: (task: Task) => void;
}

export interface ProjectTaskRequest {
	query: string;
	revision: number;
	includeCancelled?: boolean;
}

/**
 * A project's tasks. A new status revision reloads them, because status changes can move tasks, and so
 * does renaming yourself, because each task carries its assignee's name.
 */
export function useProjectTasks(
	projectId: string,
	token: string,
	{ query, revision, includeCancelled = false }: ProjectTaskRequest,
): ProjectTasks {
	// A task change can move the counts, which only the server knows exactly. Both numbers only
	// grow, so their sum changes whenever either does.
	const [countsVersion, setCountsVersion] = useState(0);
	const taskCounts = useTaskCounts(projectId, token, includeCancelled, revision + countsVersion);
	const profileName = useProfileName();
	const load = useCallback(() => listAllTasks(token, projectId, query), [token, projectId, query]);
	// Each task carries its assignee's name, so renaming yourself reloads them too.
	const refreshKey = `${revision}:${profileName ?? ''}`;
	const { data, error, isLoading, reload, setData } = useLoad(load, refreshKey);

	const onRefresh = useCallback(async (): Promise<void> => {
		await reload();
		setCountsVersion((version) => version + 1);
	}, [reload]);
	const onTaskChange = useCallback(
		(task: Task): void => {
			setData((current) => current?.map((item) => (item.id === task.id ? task : item)));
			setCountsVersion((version) => version + 1);
		},
		[setData],
	);

	return {
		tasks: data ?? NO_TASKS,
		taskCounts,
		isLoading,
		error: error?.message ?? '',
		onRefresh,
		onTaskChange,
	};
}
