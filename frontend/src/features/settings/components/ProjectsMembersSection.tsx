import { ReactNode, useCallback } from 'react';
import { request } from '../../../services/client';
import { ProjectsState } from '../../projects/hooks/useProjects';
import { useLoad } from '../../../hooks/useLoad';
import { useSignedInSession } from '../../../context/useSession';
import { Summary } from '../../../types/models';
import { SettingsHeading } from './SettingsHeading';
import { ProjectMembershipRow } from './ProjectMembershipRow';
import { countOf } from '../../../utils/display';

interface ProjectsMembersSectionProps {
	projectsState: ProjectsState;
	currentProjectId: string | undefined;
	onClose: () => void;
}

export function ProjectsMembersSection(props: ProjectsMembersSectionProps): ReactNode {
	const { projects, onRefresh } = props.projectsState;
	const { token } = useSignedInSession();
	// Leaving a project changes your open tasks, so the list is the refresh key.
	const summary = useLoad(
		useCallback(() => request<Summary>('/dashboard/summary', token), [token]),
		projects,
	).data;
	const openTasks = summary ? summary.todo + summary.inProgress : null;

	return (
		<div className="flex flex-col gap-5">
			<SettingsHeading
				title="Projects & members"
				text={`${countOf(projects.length, 'project')}${
					openTasks === null ? '' : ` · ${countOf(openTasks, 'open task')} assigned to you`
				}`}
			/>
			<ul className="rounded-card border border-line bg-card">
				{projects.map((project) => (
					<ProjectMembershipRow
						key={project.id}
						project={project}
						isCurrent={project.id === props.currentProjectId}
						onLeft={onRefresh}
						onClose={props.onClose}
					/>
				))}
			</ul>
		</div>
	);
}
