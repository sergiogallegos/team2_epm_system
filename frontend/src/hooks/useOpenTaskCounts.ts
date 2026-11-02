import { useEffect, useState } from 'react';
import { getOpenTaskCounts } from '../api/tasks';
import { OpenTaskCount } from '../types/models';

/** Counts are secondary on the Team tab, so a failure shows 0 rather than hiding the table. */
export function useOpenTaskCounts(
	projectId: string,
	token: string,
	revision: number,
): OpenTaskCount[] {
	const [counts, setCounts] = useState<OpenTaskCount[]>([]);

	useEffect(() => {
		let isActive = true;
		getOpenTaskCounts(token, projectId)
			.then((loaded) => isActive && setCounts(loaded))
			.catch(() => undefined);

		return () => {
			isActive = false;
		};
	}, [projectId, token, revision]);

	return counts;
}
