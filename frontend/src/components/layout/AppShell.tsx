import { ReactNode } from 'react';
import { Outlet, useMatch } from 'react-router-dom';
import { useProjects } from '../../hooks/useProjects';
import { useSignedInSession } from '../../hooks/useSession';
import { useShellPanels } from '../../hooks/useShellPanels';
import { cx } from '../ui/cx';
import { NewProjectModal } from './NewProjectModal';
import { ProjectSidebar } from './ProjectSidebar';
import { SettingsModal } from './SettingsModal';
import { TopBar } from './TopBar';

/** Layout for every signed-in page. Settings is state here, so it never has a URL. */
export function AppShell(): ReactNode {
	const { token } = useSignedInSession();
	const projectsState = useProjects(token);
	const panels = useShellPanels();
	const projectId = useMatch('/projects/:projectId/*')?.params.projectId;
	const project = projectsState.projects.find((candidate) => candidate.id === projectId);

	return (
		<div className="grid h-screen grid-rows-shell">
			<TopBar
				project={project}
				isSettingsOpen={panels.isSettingsOpen}
				onOpenSettings={panels.onOpenSettings}
				onToggleDrawer={panels.onToggleDrawer}
			/>
			<div
				className={cx(
					'grid min-h-0 transition-[grid-template-columns] duration-200 max-lg:grid-cols-1',
					panels.isCollapsed ? 'grid-cols-shell-collapsed' : 'grid-cols-shell',
				)}
			>
				<ProjectSidebar
					projectsState={projectsState}
					currentProjectId={projectId}
					isCollapsed={panels.isCollapsed}
					isDrawerOpen={panels.isDrawerOpen}
					onToggleCollapsed={panels.onToggleCollapsed}
					onCloseDrawer={panels.onCloseDrawer}
					onNewProject={panels.onNewProject}
				/>
				<div className="min-h-0 min-w-0 overflow-auto">
					<Outlet context={projectsState} />
				</div>
			</div>
			{panels.isSettingsOpen && <SettingsModal onClose={panels.onCloseSettings} />}
			{panels.isCreatingProject && (
				<NewProjectModal onClose={panels.onCloseNewProject} onCreated={projectsState.onRefresh} />
			)}
		</div>
	);
}
