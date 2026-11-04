import { useMatch } from 'react-router-dom';
import { CurrentProject, useCurrentProject } from './useCurrentProject';
import { ProjectsState, useProjects } from './useProjects';
import { useSignedInSession } from './useSession';
import { TaskStatuses, useTaskStatuses } from './useTaskStatuses';

export interface ShellData {
	projectsState: ProjectsState;
	currentProject: CurrentProject;
	taskStatuses: TaskStatuses;
}

/** The projects, open project, and its statuses that the shell shares with every page. */
export function useShellData(): ShellData {
	const { token } = useSignedInSession();
	const projectsState = useProjects(token);
	const projectId = useMatch('/projects/:projectId/*')?.params.projectId;
	const currentProject = useCurrentProject(projectId, projectsState, token);
	const taskStatuses = useTaskStatuses(currentProject.project?.id, token);

	return { projectsState, currentProject, taskStatuses };
}
