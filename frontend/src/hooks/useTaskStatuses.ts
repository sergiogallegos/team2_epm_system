import { useCallback, useEffect, useState } from 'react';
import { listTaskStatuses } from '../api/taskStatuses';
import { TaskStatusDefinition } from '../types/models';

export interface TaskStatuses {
	statuses: TaskStatusDefinition[];
	error: string;
	revision: number;
	onRefresh: () => Promise<void>;
}

/** The open project's statuses. The revision tells task lists that a change may have moved tasks. */
export function useTaskStatuses(projectId: string | undefined, token: string): TaskStatuses {
	const [statuses, setStatuses] = useState<TaskStatusDefinition[]>([]);
	const [error, setError] = useState('');
	const [revision, setRevision] = useState(0);

	useEffect(() => {
		if (!projectId) return;

		let isActive = true;
		listTaskStatuses(token, projectId)
			.then((loaded) => {
				if (!isActive) return;

				setStatuses(loaded);
				setError('');
			})
			.catch((failure: Error) => {
				if (isActive) setError(failure.message);
			});

		return () => {
			isActive = false;
		};
	}, [projectId, token]);

	const onRefresh = useCallback(async (): Promise<void> => {
		if (!projectId) return;

		setStatuses(await listTaskStatuses(token, projectId));
		setRevision((value) => value + 1);
	}, [projectId, token]);

	return { statuses, error, revision, onRefresh };
}
