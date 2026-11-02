import { useCallback, useEffect, useState } from 'react';
import { ApiError } from '../api/client';
import { getProject } from '../api/projects';
import { ProjectSummary } from '../types/models';
import { ProjectsState } from './useProjects';

export interface CurrentProject {
	project: ProjectSummary | undefined;
	isLoading: boolean;
	error: string;
	onRefresh: () => Promise<void>;
}

interface DirectRead {
	projectId: string;
	project?: ProjectSummary;
	error: string;
}

/** A refusal and an absent project look the same, so the page never confirms a project exists. */
function describeFailure(failure: unknown): string {
	if (failure instanceof ApiError && (failure.status === 403 || failure.status === 404)) return '';

	return failure instanceof Error ? failure.message : 'Could not load the project.';
}

/** The project in the URL. Projects outside the user's list cover the administrator override. */
export function useCurrentProject(
	projectId: string | undefined,
	projectsState: ProjectsState,
	token: string,
): CurrentProject {
	const { projects, isLoading: isListLoading, onRefresh: onRefreshList } = projectsState;
	const listed = projects.find((candidate) => candidate.id === projectId);
	const [directRead, setDirectRead] = useState<DirectRead | null>(null);
	const [revision, setRevision] = useState(0);
	const needsDirectRead = Boolean(projectId) && !isListLoading && !listed;

	useEffect(() => {
		if (!projectId || !needsDirectRead) return;

		let isActive = true;
		getProject(token, projectId)
			.then((project) => {
				if (isActive) setDirectRead({ projectId, project, error: '' });
			})
			.catch((failure: unknown) => {
				if (isActive) setDirectRead({ projectId, error: describeFailure(failure) });
			});

		return () => {
			isActive = false;
		};
	}, [projectId, needsDirectRead, token, revision]);

	const onRefresh = useCallback(async (): Promise<void> => {
		await onRefreshList();
		setRevision((value) => value + 1);
	}, [onRefreshList]);
	const read = directRead?.projectId === projectId ? directRead : null;

	return {
		project: listed ?? read?.project,
		isLoading: isListLoading || (needsDirectRead && !read),
		error: read?.error ?? '',
		onRefresh,
	};
}
