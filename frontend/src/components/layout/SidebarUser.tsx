import { ReactNode } from 'react';
import { Actor, ROLE_LABELS } from '../../types/models';
import { UserAvatar } from '../ui/UserAvatar';
import { cx } from '../ui/cx';

interface SidebarUserProps {
	actor: Actor;
	isCollapsed: boolean;
}

export function SidebarUser({ actor, isCollapsed }: SidebarUserProps): ReactNode {
	return (
		<div
			className={cx(
				'flex items-center gap-2.5 border-t border-line py-3',
				isCollapsed ? 'justify-center' : 'px-4',
			)}
		>
			<UserAvatar fullName={actor.fullName} />
			{!isCollapsed && (
				<span className="flex min-w-0 flex-col">
					<span className="truncate font-medium">{actor.fullName}</span>
					<span className="text-tiny text-muted">{ROLE_LABELS[actor.role]}</span>
				</span>
			)}
		</div>
	);
}
