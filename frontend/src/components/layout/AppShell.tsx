import { ReactNode } from 'react';
import { Outlet, useMatch } from 'react-router-dom';
import { useCurrentProject } from '../../hooks/useCurrentProject';
import { useProjects } from '../../hooks/useProjects';
import { useSignedInSession } from '../../hooks/useSession';
import { ShellOutlet } from '../../hooks/useShellOutlet';
import { useShellPanels } from '../../hooks/useShellPanels';
import { cx } from '../ui/cx';
import { NewProjectModal } from './NewProjectModal';
import { ProjectSidebar } from './ProjectSidebar';
import { SettingsModal } from './SettingsModal';
import { TopBar } from './TopBar';

function getBodyClass(isCollapsed: boolean): string {
	return cx(
		'grid min-h-0 transition-[grid-template-columns] duration-200 max-lg:grid-cols-1',
		isCollapsed ? 'grid-cols-shell-collapsed' : 'grid-cols-shell',
	);
}

/** Layout for every signed-in page. Settings is state here, so it never has a URL. */
export function AppShell(): ReactNode {
	const { token } = useSignedInSession();
	const projectsState = useProjects(token);
	const panels = useShellPanels();
	const projectId = useMatch('/projects/:projectId/*')?.params.projectId;
	const currentProject = useCurrentProject(projectId, projectsState, token);
	const outlet: ShellOutlet = { projectsState, currentProject, onNewProject: panels.onNewProject };

	return (
		<div className="grid h-screen grid-rows-shell">
			<TopBar
				project={currentProject.project}
				isSettingsOpen={panels.isSettingsOpen}
				onOpenSettings={panels.onOpenSettings}
				onToggleDrawer={panels.onToggleDrawer}
			/>
			<div className={getBodyClass(panels.isCollapsed)}>
				<ProjectSidebar
					projectsState={projectsState}
					currentProject={currentProject.project}
					isCollapsed={panels.isCollapsed}
					isDrawerOpen={panels.isDrawerOpen}
					onToggleCollapsed={panels.onToggleCollapsed}
					onCloseDrawer={panels.onCloseDrawer}
					onNewProject={panels.onNewProject}
				/>
				<div className="min-h-0 min-w-0 overflow-auto">
					<Outlet context={outlet} />
				</div>
			</div>
			{panels.isSettingsOpen && (
				<SettingsModal currentProject={currentProject} onClose={panels.onCloseSettings} />
			)}
			{panels.isCreatingProject && (
				<NewProjectModal onClose={panels.onCloseNewProject} onCreated={projectsState.onRefresh} />
			)}
		</div>
	);
}
