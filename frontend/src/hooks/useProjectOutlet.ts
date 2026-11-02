import { useOutletContext } from 'react-router-dom';
import { ProjectSummary } from '../types/models';

export interface ProjectOutlet {
	project: ProjectSummary;
	onProjectChange: () => Promise<void>;
}

/** The project resolved from the URL by ProjectLayoutPage. */
export function useProjectOutlet(): ProjectOutlet {
	return useOutletContext<ProjectOutlet>();
}
