import { useCallback } from 'react';
import { listAllProjects } from '../../../services/projects';
import { ProjectSummary } from '../../../types/models';
import { useLoad } from '../../../hooks/useLoad';

export interface ProjectsState {
	projects: ProjectSummary[];
	isLoading: boolean;
	error: string;
	onRefresh: () => Promise<void>;
}

/** Stable, so hooks that depend on the list don't reload while it is still loading. */
const NO_PROJECTS: ProjectSummary[] = [];

/** The signed-in user's projects, shared by the sidebar and project routes. */
export function useProjects(token: string): ProjectsState {
	const { data, error, isLoading, reload } = useLoad(
		useCallback(() => listAllProjects(token), [token]),
	);

	return {
		projects: data ?? NO_PROJECTS,
		isLoading,
		error: error?.message ?? '',
		onRefresh: reload,
	};
}
