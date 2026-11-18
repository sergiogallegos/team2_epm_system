import { ReactNode } from 'react';
import { Icon } from '../../../components/common/Icon';
import { cx } from '../../../utils/cx';

export type SettingsSection =
	| 'details'
	| 'preferences'
	| 'statuses'
	| 'account'
	| 'projects'
	| 'appearance'
	| 'privacy'
	| 'users';

const PROJECT_SECTIONS: { id: SettingsSection; label: string }[] = [
	{ id: 'details', label: 'Project details' },
	{ id: 'preferences', label: 'Preferences' },
	{ id: 'statuses', label: 'Task statuses' },
];
const ACCOUNT_SECTIONS: { id: SettingsSection; label: string }[] = [
	{ id: 'account', label: 'Account' },
	{ id: 'projects', label: 'Projects & members' },
	{ id: 'appearance', label: 'Preferences' },
	{ id: 'privacy', label: 'Privacy' },
];
const ADMIN_SECTIONS: { id: SettingsSection; label: string }[] = [{ id: 'users', label: 'Users' }];
const HEADING_CLASS = 'px-3 py-1.5 text-tiny font-bold tracking-widest text-muted';

interface SettingsNavProps {
	active: SettingsSection;
	hasProject: boolean;
	isAdmin: boolean;
	onSelect: (section: SettingsSection) => void;
}

/** Project sections need an open project; account sections are available from anywhere. */
export function SettingsNav({
	active,
	hasProject,
	isAdmin,
	onSelect,
}: SettingsNavProps): ReactNode {
	const group = (heading: string, sections: typeof ACCOUNT_SECTIONS): ReactNode => (
		<>
			<h3 className={HEADING_CLASS}>{heading}</h3>
			{sections.map((section) => (
				<button
					key={section.id}
					aria-current={section.id === active ? 'page' : undefined}
					className={cx(
						'rounded-control px-3 py-2 text-left max-md:min-h-11',
						section.id === active ? 'bg-primary-tint font-semibold text-primary' : 'hover:bg-hover',
					)}
					onClick={() => onSelect(section.id)}
				>
					{section.label}
				</button>
			))}
		</>
	);

	return (
		<nav
			aria-label="Settings"
			className="flex flex-col gap-1 overflow-auto border-r border-line px-3.5 py-6 max-md:max-h-48 max-md:flex-none max-md:border-r-0 max-md:border-b max-md:py-3"
		>
			<h2 className="px-3 pb-3.5 text-lg font-bold max-md:pb-1">Settings</h2>
			{hasProject && group('THIS PROJECT', PROJECT_SECTIONS)}
			{group('YOUR ACCOUNT', ACCOUNT_SECTIONS)}
			{isAdmin && group('ADMINISTRATION', ADMIN_SECTIONS)}
			<p className="mt-auto flex items-center gap-1.5 px-3 pt-3 text-xs text-muted">
				<Icon name="check" size={13} />
				Changes save automatically
			</p>
		</nav>
	);
}
