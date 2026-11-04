import { useOutletContext } from 'react-router-dom';
import { CurrentProject } from './useCurrentProject';
import { ProjectsState } from './useProjects';
import { TaskStatuses } from './useTaskStatuses';

export interface ShellOutlet {
	projectsState: ProjectsState;
	currentProject: CurrentProject;
	taskStatuses: TaskStatuses;
	onNewProject: () => void;
	onManageStatuses: () => void;
}

/** What AppShell shares with the pages it renders. */
export function useShellOutlet(): ShellOutlet {
	return useOutletContext<ShellOutlet>();
}
