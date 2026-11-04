import { ReactNode } from 'react';
import { Outlet } from 'react-router-dom';
import { ShellData, useShellData } from '../../hooks/useShellData';
import { ShellOutlet } from '../../hooks/useShellOutlet';
import { ShellPanels, useShellPanels } from '../../hooks/useShellPanels';
import { SettingsModal } from '../settings/SettingsModal';
import { cx } from '../ui/cx';
import { NewProjectModal } from './NewProjectModal';
import { ProjectSidebar } from './ProjectSidebar';
import { TopBar } from './TopBar';

function getBodyClass(isCollapsed: boolean): string {
	return cx(
		'grid min-h-0 transition-[grid-template-columns] duration-200 max-lg:grid-cols-1',
		isCollapsed ? 'grid-cols-shell-collapsed' : 'grid-cols-shell',
	);
}

/** Settings and New project, which open over the whole shell. */
function ShellModals({ data, panels }: { data: ShellData; panels: ShellPanels }): ReactNode {
	const { projectsState, currentProject, taskStatuses } = data;

	return (
		<>
			{panels.isSettingsOpen && (
				<SettingsModal
					{...{ projectsState, currentProject, taskStatuses }}
					initialSection={panels.settingsSection}
					onClose={panels.onCloseSettings}
				/>
			)}
			{panels.isCreatingProject && (
				<NewProjectModal onClose={panels.onCloseNewProject} onCreated={projectsState.onRefresh} />
			)}
		</>
	);
}

/** Layout for every signed-in page. Settings is state here, so it never has a URL. */
export function AppShell(): ReactNode {
	const data = useShellData();
	const { projectsState, currentProject } = data;
	const panels = useShellPanels();
	const { onNewProject, onManageStatuses } = panels;
	const outlet: ShellOutlet = { ...data, onNewProject, onManageStatuses };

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
					onOpenSettings={panels.onOpenSettings}
				/>
				<div className="min-h-0 min-w-0 overflow-auto">
					<Outlet context={outlet} />
				</div>
			</div>
			<ShellModals data={data} panels={panels} />
		</div>
	);
}
