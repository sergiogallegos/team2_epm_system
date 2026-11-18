import { useCallback } from 'react';
import { getTaskCounts } from '../../../services/tasks';
import { OpenTaskCount } from '../../../types/models';
import { useLoad } from '../../../hooks/useLoad';

const NO_COUNTS: OpenTaskCount[] = [];

/** The member filter's counts. They are secondary, so a failure shows 0 rather than an error. */
export function useTaskCounts(
	projectId: string,
	token: string,
	includeCancelled: boolean,
	version: number,
): OpenTaskCount[] {
	const load = useCallback(
		() => getTaskCounts(token, projectId, includeCancelled),
		[token, projectId, includeCancelled],
	);

	return useLoad(load, version).data ?? NO_COUNTS;
}
