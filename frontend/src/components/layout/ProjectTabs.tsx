import { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { useShellActions } from '../../context/useShellActions';
import { cx } from '../../utils/cx';

const ROUTED_TABS = [
	{ path: 'list', label: 'List' },
	{ path: 'board', label: 'Board' },
	{ path: 'dashboard', label: 'Dashboard' },
	{ path: 'team', label: 'Team' },
];

function getTabClass(isActive: boolean): string {
	return cx(
		'flex-none rounded-control px-4.5 py-1.5 whitespace-nowrap max-lg:px-3 max-md:min-h-11 max-md:min-w-11',
		isActive ? 'bg-card font-medium text-primary shadow-tab' : 'text-ink-secondary hover:text-ink',
	);
}

interface ProjectTabsProps {
	projectId: string;
	isSettingsOpen: boolean;
}

/** Settings sits with the tabs but opens a modal, so it is a button rather than a link. */
export function ProjectTabs({ projectId, isSettingsOpen }: ProjectTabsProps): ReactNode {
	const { onOpenSettings } = useShellActions();

	return (
		<nav
			className="flex min-w-0 gap-0.5 rounded-input border border-line-soft bg-canvas p-0.75 max-lg:overflow-x-auto"
			aria-label="Project"
		>
			{ROUTED_TABS.map((tab) => (
				<NavLink
					key={tab.path}
					to={`/projects/${projectId}/${tab.path}`}
					className={({ isActive }) => getTabClass(isActive && !isSettingsOpen)}
				>
					{tab.label}
				</NavLink>
			))}
			<button className={getTabClass(isSettingsOpen)} onClick={onOpenSettings}>
				Settings
			</button>
		</nav>
	);
}
