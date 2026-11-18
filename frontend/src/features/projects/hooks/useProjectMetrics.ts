import { useEffect, useState } from 'react';
import { getProjectMetrics } from '../../../services/metrics';
import { subscribeToTaskWrites } from '../../../services/tasks';
import { DashboardMetrics } from '../../../types/models';
import { getLocalToday } from '../../../utils/workingDays';
import { useProfileName } from '../../../context/useSession';

interface LoadedMetrics {
	projectId: string;
	metrics: DashboardMetrics;
}

/**
 * A project's metrics, reloaded after every task write and status revision. Only the newest
 * response is kept, and a failed reload keeps the last values rather than blanking the bar.
 */
export function useProjectMetrics(
	projectId: string,
	token: string,
	statusRevision: number,
): DashboardMetrics | null {
	const [loaded, setLoaded] = useState<LoadedMetrics | null>(null);
	// Workload and Needs attention show names, so renaming yourself reloads them.
	const profileName = useProfileName();

	useEffect(() => {
		let latestRequest = 0;
		const load = (): void => {
			latestRequest += 1;
			const thisRequest = latestRequest;
			getProjectMetrics(token, projectId, getLocalToday())
				.then((metrics) => {
					if (thisRequest === latestRequest) setLoaded({ projectId, metrics });
				})
				.catch(() => undefined);
		};

		load();
		const unsubscribe = subscribeToTaskWrites(load);

		return () => {
			latestRequest = -1;
			unsubscribe();
		};
	}, [projectId, token, statusRevision, profileName]);

	return loaded?.projectId === projectId ? loaded.metrics : null;
}
