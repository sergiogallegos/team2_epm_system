import { useOutletContext } from 'react-router-dom';
import { DashboardMetrics, ProjectSummary } from '../types/models';
import { TaskStatuses } from '../features/tasks/hooks/useTaskStatuses';

export interface ProjectOutlet {
	project: ProjectSummary;
	taskStatuses: TaskStatuses;
	onProjectChange: () => Promise<void>;
	metrics: DashboardMetrics | null;
}

/** The project resolved from the URL by ProjectLayoutPage. */
export function useProjectOutlet(): ProjectOutlet {
	return useOutletContext<ProjectOutlet>();
}
