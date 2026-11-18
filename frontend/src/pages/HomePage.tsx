import { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { Button } from '../components/common/Button';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorMessage } from '../components/common/ErrorMessage';
import { PageContent } from '../components/common/PageContent';
import { StatusMessage } from '../components/common/StatusMessage';
import { useShellActions } from '../context/useShellActions';
import { useShellOutlet } from '../hooks/useShellOutlet';

/** Where signing in lands: the first project's List, or a prompt to create one. */
export function HomePage(): ReactNode {
	const { projectsState } = useShellOutlet();
	const { onNewProject } = useShellActions();
	const [firstProject] = projectsState.projects;

	if (firstProject) return <Navigate to={`/projects/${firstProject.id}/list`} replace />;

	return (
		<PageContent>
			{projectsState.isLoading && <StatusMessage>Loading projects…</StatusMessage>}
			{projectsState.error && <ErrorMessage>{projectsState.error}</ErrorMessage>}
			{!projectsState.isLoading && !projectsState.error && (
				<EmptyState
					title="Create your first project"
					text="Projects hold your tasks, board and team. You'll be the Owner."
				>
					<Button onClick={onNewProject}>+ New project</Button>
				</EmptyState>
			)}
		</PageContent>
	);
}
