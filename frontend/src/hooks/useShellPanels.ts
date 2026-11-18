import { useCallback, useState } from 'react';
import { SettingsSection } from '../features/settings/components/SettingsNav';

export interface ShellPanels {
	isCollapsed: boolean;
	isDrawerOpen: boolean;
	isSettingsOpen: boolean;
	settingsSection: SettingsSection | undefined;
	isCreatingProject: boolean;
	onToggleCollapsed: () => void;
	onToggleDrawer: () => void;
	onCloseDrawer: () => void;
	onOpenSettings: () => void;
	onManageStatuses: () => void;
	onCloseSettings: () => void;
	onNewProject: () => void;
	onCloseNewProject: () => void;
}

/** Sidebar and modal visibility for the application shell. */
export function useShellPanels(): ShellPanels {
	const [isCollapsed, setIsCollapsed] = useState(false);
	const [isDrawerOpen, setIsDrawerOpen] = useState(false);
	const [isSettingsOpen, setIsSettingsOpen] = useState(false);
	const [settingsSection, setSettingsSection] = useState<SettingsSection>();
	const [isCreatingProject, setIsCreatingProject] = useState(false);

	return {
		isCollapsed,
		isDrawerOpen,
		isSettingsOpen,
		settingsSection,
		isCreatingProject,
		onToggleCollapsed: () => setIsCollapsed(!isCollapsed),
		onToggleDrawer: () => setIsDrawerOpen(!isDrawerOpen),
		onCloseDrawer: () => setIsDrawerOpen(false),
		onOpenSettings: () => {
			setSettingsSection(undefined);
			setIsSettingsOpen(true);
		},
		onManageStatuses: () => {
			setSettingsSection('statuses');
			setIsSettingsOpen(true);
		},
		onCloseSettings: useCallback(() => setIsSettingsOpen(false), []),
		onNewProject: () => {
			setIsDrawerOpen(false);
			setIsCreatingProject(true);
		},
		onCloseNewProject: useCallback(() => setIsCreatingProject(false), []),
	};
}
