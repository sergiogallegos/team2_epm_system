import { ReactNode } from 'react';
import { Link, Navigate, Outlet, useLocation } from 'react-router-dom';
import { BottomBar } from '../components/layout/BottomBar';
import { ReadOnlyBanner } from '../components/layout/ReadOnlyBanner';
import { ErrorMessage } from '../components/common/ErrorMessage';
import { PageContent } from '../components/common/PageContent';
import { PageTitle } from '../components/common/PageTitle';
import { StatusMessage } from '../components/common/StatusMessage';
import { useProjectMetrics } from '../features/projects/hooks/useProjectMetrics';
import { isAfterSignIn } from '../hooks/useReturnPath';
import { ProjectOutlet } from '../hooks/useProjectOutlet';
import { useSignedInSession } from '../context/useSession';
import { useShellOutlet } from '../hooks/useShellOutlet';
import { TaskStatuses } from '../features/tasks/hooks/useTaskStatuses';
import { ProjectSummary } from '../types/models';

interface ProjectContentProps {
	project: ProjectSummary;
	taskStatuses: TaskStatuses;
	onRefresh: () => Promise<void>;
}

/** Separate so metrics are only requested once the project is known to be readable. */
function ProjectContent(props: ProjectContentProps): ReactNode {
	const { project, taskStatuses, onRefresh } = props;
	const { token } = useSignedInSession();
	const metrics = useProjectMetrics(project.id, token, taskStatuses.revision);
	const outlet: ProjectOutlet = {
		...{ project, taskStatuses, metrics },
		onProjectChange: onRefresh,
	};

	return (
		<div className="grid h-full grid-rows-project">
			<div className="min-h-0 overflow-auto">
				<ReadOnlyBanner project={project} onReopened={onRefresh} />
				<Outlet key={project.id} context={outlet} />
			</div>
			<BottomBar project={project} metrics={metrics} />
		</div>
	);
}

/**
 * Right after signing in, the URL may be the previous account's project, so it opens the user's own
 * first project instead. Otherwise it says the project is absent, never that it exists.
 */
function ProjectNotFound(): ReactNode {
	if (isAfterSignIn(useLocation().state)) return <Navigate to="/" replace />;

	return (
		<PageContent>
			<PageTitle>Project not found</PageTitle>
			<p className="my-3 text-muted">It doesn&apos;t exist, or you aren&apos;t a member of it.</p>
			<Link className="text-primary underline" to="/my-work">
				Go to My work
			</Link>
		</PageContent>
	);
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

	if (!project) return <ProjectNotFound />;

	return <ProjectContent {...{ project, taskStatuses, onRefresh }} />;
}
