import { ReactNode } from 'react';
import { ProjectsState } from '../../hooks/useProjects';
import { getProjectRoleLabel } from '../../hooks/useProjectPermissions';
import { useSignedInSession } from '../../hooks/useSession';
import { ProjectSummary } from '../../types/models';
import { cx } from '../ui/cx';
import { NewProjectCard } from './NewProjectCard';
import { ProjectCard } from './ProjectCard';
import { SidebarHeading } from './SidebarHeading';
import { SidebarScrim } from './SidebarScrim';
import { SidebarStatus } from './SidebarStatus';
import { SidebarUser } from './SidebarUser';

interface ProjectSidebarProps {
	projectsState: ProjectsState;
	currentProject: ProjectSummary | undefined;
	isCollapsed: boolean;
	isDrawerOpen: boolean;
	onToggleCollapsed: () => void;
	onCloseDrawer: () => void;
	onNewProject: () => void;
}

/** Any user can create a project and becomes its Owner. */
export function ProjectSidebar(props: ProjectSidebarProps): ReactNode {
	const { projectsState, currentProject, isCollapsed, isDrawerOpen } = props;
	const { actor } = useSignedInSession();

	return (
		<>
			{isDrawerOpen && <SidebarScrim onClose={props.onCloseDrawer} />}
			<aside
				className={cx(
					'flex min-h-0 flex-col border-r border-line bg-white max-lg:fixed max-lg:top-topbar max-lg:bottom-0 max-lg:left-0 max-lg:z-25 max-lg:w-sidebar max-lg:transition-transform max-lg:duration-200',
					!isDrawerOpen && 'max-lg:-translate-x-full',
				)}
			>
				<div
					className={cx(
						'flex flex-1 flex-col gap-1.5 overflow-auto',
						isCollapsed ? 'items-center py-2.5' : 'px-2 py-3.5',
					)}
				>
					<SidebarHeading isCollapsed={isCollapsed} onToggleCollapsed={props.onToggleCollapsed} />
					{!isCollapsed && <SidebarStatus projectsState={projectsState} />}
					{projectsState.projects.map((project) => (
						<ProjectCard
							key={project.id}
							project={project}
							isActive={project.id === currentProject?.id}
							isCollapsed={isCollapsed}
							onOpen={props.onCloseDrawer}
						/>
					))}
					<NewProjectCard isCollapsed={isCollapsed} onNewProject={props.onNewProject} />
				</div>
				<SidebarUser
					actor={actor}
					roleLabel={getProjectRoleLabel(actor, currentProject)}
					isCollapsed={isCollapsed}
				/>
			</aside>
		</>
	);
}
