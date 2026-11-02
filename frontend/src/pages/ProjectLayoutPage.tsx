import { ReactNode } from 'react';
import { Link, Outlet } from 'react-router-dom';
import { BottomBar } from '../components/layout/BottomBar';
import { ReadOnlyBanner } from '../components/layout/ReadOnlyBanner';
import { ErrorMessage } from '../components/ui/ErrorMessage';
import { PageContent } from '../components/ui/PageContent';
import { PageTitle } from '../components/ui/PageTitle';
import { StatusMessage } from '../components/ui/StatusMessage';
import { useProjectMetrics } from '../hooks/useProjectMetrics';
import { ProjectOutlet } from '../hooks/useProjectOutlet';
import { useSignedInSession } from '../hooks/useSession';
import { useShellOutlet } from '../hooks/useShellOutlet';
import { Project } from '../types/models';

interface ProjectBottomBarProps {
	project: Project;
	statusRevision: number;
}

/** Separate so metrics are only requested once the project is known to be readable. */
function ProjectBottomBar({ project, statusRevision }: ProjectBottomBarProps): ReactNode {
	const { token } = useSignedInSession();
	const metrics = useProjectMetrics(project.id, token, statusRevision);

	return <BottomBar project={project} metrics={metrics} />;
}

/** Shows the project in the URL. A project the user cannot see is treated as absent. */
export function ProjectLayoutPage(): ReactNode {
	const { projectsState, currentProject, taskStatuses } = useShellOutlet();
	const { project, isLoading, onRefresh } = currentProject;
	const error = projectsState.error || currentProject.error;

	if (isLoading)
		return (
			<PageContent>
				<StatusMessage>Loading project…</StatusMessage>
			</PageContent>
		);

	if (error)
		return (
			<PageContent>
				<ErrorMessage>{error}</ErrorMessage>
			</PageContent>
		);

	if (!project)
		return (
			<PageContent>
				<PageTitle>Project not found</PageTitle>
				<p className="my-3 text-muted">It doesn&apos;t exist, or you aren&apos;t a member of it.</p>
				<Link className="text-primary underline" to="/">
					Go to My work
				</Link>
			</PageContent>
		);

	const outlet: ProjectOutlet = { project, taskStatuses, onProjectChange: onRefresh };

	return (
		<div className="grid h-full grid-rows-project">
			<div className="min-h-0 overflow-auto">
				<ReadOnlyBanner project={project} onReopened={onRefresh} />
				<Outlet key={project.id} context={outlet} />
			</div>
			<ProjectBottomBar project={project} statusRevision={taskStatuses.revision} />
		</div>
	);
}
