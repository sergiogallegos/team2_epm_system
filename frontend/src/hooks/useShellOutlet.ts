import { useOutletContext } from 'react-router-dom';
import { CurrentProject } from '../features/projects/hooks/useCurrentProject';
import { ProjectsState } from '../features/projects/hooks/useProjects';
import { TaskStatuses } from '../features/tasks/hooks/useTaskStatuses';

export interface ShellOutlet {
	projectsState: ProjectsState;
	currentProject: CurrentProject;
	taskStatuses: TaskStatuses;
}

/** The data AppShell shares with the pages it renders; its actions are in useShellActions. */
export function useShellOutlet(): ShellOutlet {
	return useOutletContext<ShellOutlet>();
}
