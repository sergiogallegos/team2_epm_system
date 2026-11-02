import { ReactNode } from 'react';
import { Icon } from '../layout/Icon';
import { cx } from '../ui/cx';

export type SettingsSection = 'details' | 'statuses';

const SECTIONS: { id: SettingsSection; label: string }[] = [
	{ id: 'details', label: 'Project details' },
	{ id: 'statuses', label: 'Task statuses' },
];

interface SettingsNavProps {
	active: SettingsSection;
	onSelect: (section: SettingsSection) => void;
}

/** Only sections that exist are listed. Autosave applies to statuses, not the interim form. */
export function SettingsNav({ active, onSelect }: SettingsNavProps): ReactNode {
	return (
		<nav
			aria-label="Settings"
			className="flex flex-col gap-1 border-r border-line px-3.5 py-6 max-md:border-r-0 max-md:border-b max-md:py-3"
		>
			<h2 className="px-3 pb-3.5 text-lg font-bold max-md:pb-1">Settings</h2>
			<h3 className="px-3 py-1.5 text-tiny font-bold tracking-widest text-muted">THIS PROJECT</h3>
			{SECTIONS.map((section) => (
				<button
					key={section.id}
					aria-current={section.id === active ? 'page' : undefined}
					className={cx(
						'rounded-control px-3 py-2 text-left',
						section.id === active ? 'bg-primary-tint font-semibold text-primary' : 'hover:bg-hover',
					)}
					onClick={() => onSelect(section.id)}
				>
					{section.label}
				</button>
			))}
			{active === 'statuses' && (
				<p className="mt-auto flex items-center gap-1.5 px-3 text-xs text-muted max-md:mt-1">
					<Icon name="check" size={13} />
					Changes save automatically
				</p>
			)}
		</nav>
	);
}
