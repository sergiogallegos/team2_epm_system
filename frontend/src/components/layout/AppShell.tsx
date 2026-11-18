import { ReactNode } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { ShellActions, ShellActionsContext } from '../../context/useShellActions';
import { ShellData, useShellData } from '../../hooks/useShellData';
import { ErrorBoundary } from '../common/ErrorBoundary';
import { ShellOutlet } from '../../hooks/useShellOutlet';
import { ShellPanels, useShellPanels } from '../../hooks/useShellPanels';
import { SettingsModal } from '../../features/settings/components/SettingsModal';
import { cx } from '../../utils/cx';
import { NewProjectModal } from '../../features/projects/components/NewProjectModal';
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
	const { onOpenSettings, onManageStatuses, onNewProject } = panels;
	const actions: ShellActions = { onOpenSettings, onManageStatuses, onNewProject };
	const outlet: ShellOutlet = data;
	const { pathname } = useLocation();

	return (
		<ShellActionsContext.Provider value={actions}>
			<div className="grid h-screen grid-rows-shell">
				<TopBar
					project={currentProject.project}
					isSettingsOpen={panels.isSettingsOpen}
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
					/>
					<div className="min-h-0 min-w-0 overflow-auto">
						{/* The sidebar stays usable, and moving to another page clears the error. */}
						<ErrorBoundary resetKey={pathname}>
							<Outlet context={outlet} />
						</ErrorBoundary>
					</div>
				</div>
				<ShellModals data={data} panels={panels} />
			</div>
		</ShellActionsContext.Provider>
	);
}
