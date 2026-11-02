import { useCallback, useEffect, useState } from 'react';
import { listAllProjects } from '../api/projects';
import { ProjectSummary } from '../types/models';

export interface ProjectsState {
	projects: ProjectSummary[];
	isLoading: boolean;
	error: string;
	onRefresh: () => Promise<void>;
}

/** The signed-in user's projects, shared by the sidebar and project routes. */
export function useProjects(token: string): ProjectsState {
	const [projects, setProjects] = useState<ProjectSummary[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState('');

	useEffect(() => {
		let isActive = true;
		listAllProjects(token)
			.then((loaded) => {
				if (isActive) setProjects(loaded);
			})
			.catch((failure: Error) => {
				if (isActive) setError(failure.message);
			})
			.finally(() => {
				if (isActive) setIsLoading(false);
			});

		return () => {
			isActive = false;
		};
	}, [token]);

	const onRefresh = useCallback(async (): Promise<void> => {
		setProjects(await listAllProjects(token));
		setError('');
	}, [token]);

	return { projects, isLoading, error, onRefresh };
}
