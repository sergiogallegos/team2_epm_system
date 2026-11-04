import { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorMessage } from '../components/ui/ErrorMessage';
import { PageContent } from '../components/ui/PageContent';
import { StatusMessage } from '../components/ui/StatusMessage';
import { useShellOutlet } from '../hooks/useShellOutlet';

/** Where signing in lands: the first project's List, or a prompt to create one. */
export function HomePage(): ReactNode {
	const { projectsState, onNewProject } = useShellOutlet();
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
