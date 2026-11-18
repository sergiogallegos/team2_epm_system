import { useCallback, useState } from 'react';
import { listTaskStatuses } from '../../../services/taskStatuses';
import { TaskStatusDefinition } from '../../../types/models';
import { useLoad } from '../../../hooks/useLoad';

const NO_STATUSES: TaskStatusDefinition[] = [];

export interface TaskStatuses {
	statuses: TaskStatusDefinition[];
	error: string;
	revision: number;
	onRefresh: () => Promise<void>;
}

/** The open project's statuses. The revision tells task lists that a change may have moved tasks. */
export function useTaskStatuses(projectId: string | undefined, token: string): TaskStatuses {
	const [revision, setRevision] = useState(0);
	const load = useCallback(() => listTaskStatuses(token, projectId ?? ''), [token, projectId]);
	const { data, error, reload } = useLoad(projectId ? load : null);

	const onRefresh = useCallback(async (): Promise<void> => {
		await reload();
		setRevision((value) => value + 1);
	}, [reload]);

	return { statuses: data ?? NO_STATUSES, error: error?.message ?? '', revision, onRefresh };
}
