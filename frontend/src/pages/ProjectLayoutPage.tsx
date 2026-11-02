import { ReactNode } from 'react';
import { Link, Outlet, useOutletContext, useParams } from 'react-router-dom';
import { BottomBar } from '../components/layout/BottomBar';
import { ErrorMessage } from '../components/ui/ErrorMessage';
import { PageContent } from '../components/ui/PageContent';
import { PageTitle } from '../components/ui/PageTitle';
import { StatusMessage } from '../components/ui/StatusMessage';
import { ProjectOutlet } from '../hooks/useProjectOutlet';
import { ProjectsState } from '../hooks/useProjects';

/** Resolves the project in the URL. A project the user cannot see is treated as absent. */
export function ProjectLayoutPage(): ReactNode {
	const { projectId } = useParams();
	const { projects, isLoading, error, onRefresh } = useOutletContext<ProjectsState>();
	const project = projects.find((candidate) => candidate.id === projectId);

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

	const outlet: ProjectOutlet = { project, onProjectChange: onRefresh };

	return (
		<div className="grid h-full grid-rows-project">
			<div className="min-h-0 overflow-auto">
				<Outlet key={project.id} context={outlet} />
			</div>
			<BottomBar project={project} />
		</div>
	);
}
