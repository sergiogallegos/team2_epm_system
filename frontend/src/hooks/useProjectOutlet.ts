import { useOutletContext } from 'react-router-dom';
import { ProjectSummary } from '../types/models';
import { TaskStatuses } from './useTaskStatuses';

export interface ProjectOutlet {
	project: ProjectSummary;
	taskStatuses: TaskStatuses;
	onProjectChange: () => Promise<void>;
}

/** The project resolved from the URL by ProjectLayoutPage. */
export function useProjectOutlet(): ProjectOutlet {
	return useOutletContext<ProjectOutlet>();
}
