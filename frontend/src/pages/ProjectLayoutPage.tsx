import { ReactNode } from 'react';
import { Link, Navigate, Outlet, useLocation } from 'react-router-dom';
import { BottomBar } from '../components/layout/BottomBar';
import { ReadOnlyBanner } from '../components/layout/ReadOnlyBanner';
import { ErrorMessage } from '../components/ui/ErrorMessage';
import { PageContent } from '../components/ui/PageContent';
import { PageTitle } from '../components/ui/PageTitle';
import { StatusMessage } from '../components/ui/StatusMessage';
import { useProjectMetrics } from '../hooks/useProjectMetrics';
import { isAfterSignIn } from '../hooks/useReturnPath';
import { ProjectOutlet } from '../hooks/useProjectOutlet';
import { useSignedInSession } from '../hooks/useSession';
import { useShellOutlet } from '../hooks/useShellOutlet';
import { TaskStatuses } from '../hooks/useTaskStatuses';
import { ProjectSummary } from '../types/models';

interface ProjectContentProps {
	project: ProjectSummary;
	taskStatuses: TaskStatuses;
	onRefresh: () => Promise<void>;
	onManageStatuses: () => void;
}

/** Separate so metrics are only requested once the project is known to be readable. */
function ProjectContent(props: ProjectContentProps): ReactNode {
	const { project, taskStatuses, onRefresh, onManageStatuses } = props;
	const { token } = useSignedInSession();
	const metrics = useProjectMetrics(project.id, token, taskStatuses.revision);
	const outlet: ProjectOutlet = {
		...{ project, taskStatuses, metrics, onManageStatuses },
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
	const { projectsState, currentProject, taskStatuses, onManageStatuses } = useShellOutlet();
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

	return <ProjectContent {...{ project, taskStatuses, onRefresh, onManageStatuses }} />;
}
