import { ReactNode, useEffect, useState } from 'react';
import { request } from '../../api/client';
import { ProjectsState } from '../../hooks/useProjects';
import { useSignedInSession } from '../../hooks/useSession';
import { Summary } from '../../types/models';
import { SettingsHeading } from './SettingsHeading';
import { ProjectMembershipRow } from './ProjectMembershipRow';

interface ProjectsMembersSectionProps {
	projectsState: ProjectsState;
	currentProjectId: string | undefined;
	onClose: () => void;
}

export function ProjectsMembersSection(props: ProjectsMembersSectionProps): ReactNode {
	const { projects, onRefresh } = props.projectsState;
	const { token } = useSignedInSession();
	const [openTasks, setOpenTasks] = useState<number | null>(null);

	useEffect(() => {
		let isActive = true;
		request<Summary>('/dashboard/summary', token)
			.then((summary) => isActive && setOpenTasks(summary.todo + summary.inProgress))
			.catch(() => undefined);

		return () => {
			isActive = false;
		};
	}, [token, projects]);

	return (
		<div className="flex flex-col gap-5">
			<SettingsHeading
				title="Projects & members"
				text={`${projects.length} ${projects.length === 1 ? 'project' : 'projects'}${
					openTasks === null
						? ''
						: ` · ${openTasks} open ${openTasks === 1 ? 'task' : 'tasks'} assigned to you`
				}`}
			/>
			<ul className="rounded-card border border-line bg-white">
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
