import { ReactNode } from 'react';
import { ProjectsState } from '../../features/projects/hooks/useProjects';

interface SidebarStatusProps {
	projectsState: ProjectsState;
}

/** The loading, error, and empty states of the project list. */
export function SidebarStatus({ projectsState }: SidebarStatusProps): ReactNode {
	const { projects, isLoading, error } = projectsState;

	if (isLoading)
		return (
			<p className="px-2 text-xs text-muted" role="status">
				Loading…
			</p>
		);

	if (error)
		return (
			<p className="px-2 text-xs text-danger" role="alert">
				{error}
			</p>
		);

	return projects.length === 0 ? <p className="px-2 text-xs text-muted">No projects yet</p> : null;
}
