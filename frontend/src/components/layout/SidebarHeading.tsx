import { ReactNode } from 'react';
import { IconButton } from '../common/IconButton';
import { cx } from '../../utils/cx';
import { Icon } from '../common/Icon';

interface SidebarHeadingProps {
	isCollapsed: boolean;
	onToggleCollapsed: () => void;
}

export function SidebarHeading({ isCollapsed, onToggleCollapsed }: SidebarHeadingProps): ReactNode {
	return (
		<div
			className={cx(
				'flex items-center justify-between text-tiny font-bold tracking-widest text-muted',
				!isCollapsed && 'pr-0.5 pb-1 pl-2',
			)}
		>
			{!isCollapsed && <span>PROJECTS</span>}
			<IconButton
				className="max-lg:hidden"
				aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
				onClick={onToggleCollapsed}
			>
				<Icon name={isCollapsed ? 'chevron-right' : 'chevron-left'} size={16} />
			</IconButton>
		</div>
	);
}
