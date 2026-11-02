import { useCallback, useState } from 'react';

export interface ShellPanels {
	isCollapsed: boolean;
	isDrawerOpen: boolean;
	isSettingsOpen: boolean;
	isCreatingProject: boolean;
	onToggleCollapsed: () => void;
	onToggleDrawer: () => void;
	onCloseDrawer: () => void;
	onOpenSettings: () => void;
	onCloseSettings: () => void;
	onNewProject: () => void;
	onCloseNewProject: () => void;
}

/** Sidebar and modal visibility for the application shell. */
export function useShellPanels(): ShellPanels {
	const [isCollapsed, setIsCollapsed] = useState(false);
	const [isDrawerOpen, setIsDrawerOpen] = useState(false);
	const [isSettingsOpen, setIsSettingsOpen] = useState(false);
	const [isCreatingProject, setIsCreatingProject] = useState(false);

	return {
		isCollapsed,
		isDrawerOpen,
		isSettingsOpen,
		isCreatingProject,
		onToggleCollapsed: () => setIsCollapsed(!isCollapsed),
		onToggleDrawer: () => setIsDrawerOpen(!isDrawerOpen),
		onCloseDrawer: () => setIsDrawerOpen(false),
		onOpenSettings: () => setIsSettingsOpen(true),
		onCloseSettings: useCallback(() => setIsSettingsOpen(false), []),
		onNewProject: () => {
			setIsDrawerOpen(false);
			setIsCreatingProject(true);
		},
		onCloseNewProject: useCallback(() => setIsCreatingProject(false), []),
	};
}
