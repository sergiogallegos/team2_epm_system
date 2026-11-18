import { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ProjectSummary } from '../../types/models';
import { cx } from '../../utils/cx';
import { ProjectAvatar } from '../common/ProjectAvatar';
import { countOf } from '../../utils/display';

interface ProjectCardProps {
	project: ProjectSummary;
	isActive: boolean;
	isCollapsed: boolean;
	onOpen: () => void;
}

export function ProjectCard({
	project,
	isActive,
	isCollapsed,
	onOpen,
}: ProjectCardProps): ReactNode {
	return (
		<Link
			className={cx(
				'flex items-center gap-2.5 rounded-input border text-ink hover:border-primary-border max-md:min-h-11',
				isCollapsed ? 'p-1' : 'px-2.5 py-2.25',
				isActive ? 'border-primary-border bg-primary-tint' : 'border-line bg-card',
				isCollapsed && !isActive && 'border-transparent',
			)}
			to={`/projects/${project.id}/list`}
			title={project.name}
			onClick={onOpen}
		>
			<ProjectAvatar project={project} />
			{!isCollapsed && (
				<span className="flex min-w-0 flex-col">
					<span className="truncate font-medium">{project.name}</span>
					<span className="text-tiny text-muted">{countOf(project.memberCount, 'member')}</span>
				</span>
			)}
		</Link>
	);
}
