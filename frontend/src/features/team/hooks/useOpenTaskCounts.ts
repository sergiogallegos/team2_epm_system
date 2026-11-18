import { useCallback } from 'react';
import { getOpenTaskCounts } from '../../../services/tasks';
import { OpenTaskCount } from '../../../types/models';
import { useLoad } from '../../../hooks/useLoad';

const NO_COUNTS: OpenTaskCount[] = [];

/** Counts are secondary on the Team tab, so a failure shows 0 rather than hiding the table. */
export function useOpenTaskCounts(
	projectId: string,
	token: string,
	revision: number,
): OpenTaskCount[] {
	const load = useCallback(() => getOpenTaskCounts(token, projectId), [token, projectId]);

	return useLoad(load, revision).data ?? NO_COUNTS;
}
