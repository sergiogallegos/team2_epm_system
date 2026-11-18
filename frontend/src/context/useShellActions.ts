import { createContext, useContext } from 'react';

/** Opening the shell's modals, from anywhere inside the shell. */
export interface ShellActions {
	onOpenSettings: () => void;
	/** Opens Settings at Task statuses. */
	onManageStatuses: () => void;
	onNewProject: () => void;
}

export const ShellActionsContext = createContext<ShellActions | null>(null);

/**
 * AppShell provides these, so a button deep in the page opens a modal without every component in
 * between passing the callback along.
 */
export function useShellActions(): ShellActions {
	const actions = useContext(ShellActionsContext);

	if (!actions) throw new Error('useShellActions must be used inside AppShell.');

	return actions;
}
