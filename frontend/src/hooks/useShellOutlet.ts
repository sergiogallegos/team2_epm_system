import { useOutletContext } from 'react-router-dom';
import { CurrentProject } from './useCurrentProject';
import { ProjectsState } from './useProjects';

export interface ShellOutlet {
	projectsState: ProjectsState;
	currentProject: CurrentProject;
	onNewProject: () => void;
}

/** What AppShell shares with the pages it renders. */
export function useShellOutlet(): ShellOutlet {
	return useOutletContext<ShellOutlet>();
}
