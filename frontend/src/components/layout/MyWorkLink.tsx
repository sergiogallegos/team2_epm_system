import { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { cx } from '../../utils/cx';
import { Icon } from '../common/Icon';

interface MyWorkLinkProps {
	isCollapsed: boolean;
	onOpen: () => void;
}

/** Contracts 32–37: your tasks across every project, always one click away (decision 20). */
export function MyWorkLink({ isCollapsed, onOpen }: MyWorkLinkProps): ReactNode {
	return (
		<NavLink
			to="/my-work"
			title="My work"
			aria-label={isCollapsed ? 'My work' : undefined}
			className={({ isActive }) =>
				cx(
					'mb-2 flex items-center gap-2.5 rounded-input border font-medium text-ink hover:border-primary-border max-md:min-h-11',
					isCollapsed ? 'p-1' : 'px-2.5 py-2.25',
					isActive ? 'border-primary-border bg-primary-tint text-primary' : 'border-transparent',
				)
			}
			onClick={onOpen}
		>
			<span className="grid size-7 flex-none place-items-center rounded-control border border-line bg-card">
				<Icon name="tasks" size={16} />
			</span>
			{!isCollapsed && 'My work'}
		</NavLink>
	);
}
