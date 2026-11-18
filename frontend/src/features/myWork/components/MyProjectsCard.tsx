import { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { HealthLabel, ProjectSummary } from '../../../types/models';
import { DashboardCard, FILL_ROW_SCROLL } from '../../dashboard/components/DashboardCard';
import { HEALTH_CLASSES } from '../../dashboard/components/HealthCard';
import { ProjectAvatar } from '../../../components/common/ProjectAvatar';
import { RoleBadge } from '../../../components/common/RoleBadge';
import { countOf } from '../../../utils/display';
import { Badge } from '../../../components/common/Badge';

function HealthChip({
	project,
	label,
}: {
	project: ProjectSummary;
	label?: HealthLabel;
}): ReactNode {
	if (project.status === 'COMPLETED') return <Badge tone="bg-surface text-muted">Completed</Badge>;

	return label ? <Badge tone={HEALTH_CLASSES[label].badge}>{label}</Badge> : null;
}

interface MyProjectsCardProps {
	projects: ProjectSummary[];
	openCounts: Map<string, number>;
	health: Map<string, HealthLabel>;
}

/** Each project you belong to: your role, your open tasks there, and the project's health. */
export function MyProjectsCard({ projects, openCounts, health }: MyProjectsCardProps): ReactNode {
	return (
		<DashboardCard
			title="Your projects"
			note="Your role and open tasks"
			scrollClass={FILL_ROW_SCROLL}
		>
			<ul>
				{projects.map((project) => {
					const open = openCounts.get(project.id) ?? 0;

					return (
						<li key={project.id} className="border-t border-line-row first:border-t-0">
							<Link
								to={`/projects/${project.id}/list`}
								className="flex items-center gap-3 px-5 py-3 hover:bg-surface max-md:min-h-11"
							>
								<ProjectAvatar project={project} />
								<span className="min-w-0 flex-1">
									<span className="block truncate font-medium">{project.name}</span>
									<span className="block text-xs text-muted">
										{countOf(open, 'open task')} for you
									</span>
								</span>
								<span className="flex flex-col items-end gap-1">
									{project.myRole && <RoleBadge role={project.myRole} />}
									<HealthChip project={project} label={health.get(project.id)} />
								</span>
							</Link>
						</li>
					);
				})}
			</ul>
		</DashboardCard>
	);
}
