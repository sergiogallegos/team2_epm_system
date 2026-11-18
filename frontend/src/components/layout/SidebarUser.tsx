import { ReactNode } from 'react';
import { MenuState, useMenu } from '../../hooks/useMenu';
import { useSignedInSession } from '../../context/useSession';
import { useShellActions } from '../../context/useShellActions';
import { Button } from '../common/Button';
import { Popover } from '../common/Popover';
import { UserAvatar } from '../common/UserAvatar';
import { cx } from '../../utils/cx';

interface SidebarUserProps {
	isCollapsed: boolean;
}

interface AccountMenuProps {
	menu: MenuState;
	onOpenSettings: () => void;
}

/** Opens above the sidebar's user row. */
function AccountMenu({ menu, onOpenSettings }: AccountMenuProps): ReactNode {
	const { actor, onSignOut } = useSignedInSession();

	return (
		<Popover
			menu={menu}
			className="absolute bottom-full left-2 mb-2 w-60 rounded-button border border-line bg-card p-3 shadow-menu"
		>
			<div className="font-medium">{actor.fullName}</div>
			<div className="mb-2.5 text-xs wrap-anywhere text-muted">{actor.email}</div>
			<Button className="mb-2 w-full" variant="secondary" onClick={onOpenSettings}>
				Settings
			</Button>
			<Button className="w-full" variant="secondary" onClick={onSignOut}>
				Log out
			</Button>
		</Popover>
	);
}

/** The signed-in user's name, opening a menu with Settings and Log out. */
export function SidebarUser({ isCollapsed }: SidebarUserProps): ReactNode {
	const { actor } = useSignedInSession();
	const { onOpenSettings } = useShellActions();
	const menu = useMenu();

	return (
		<div className="relative border-t border-line" onKeyDown={menu.onKeyDown}>
			<button
				ref={menu.triggerRef}
				className={cx(
					'flex w-full items-center gap-2.5 py-3 text-left hover:bg-hover max-md:min-h-11',
					isCollapsed ? 'justify-center' : 'px-4',
				)}
				aria-label={isCollapsed ? `Account menu for ${actor.fullName}` : undefined}
				aria-expanded={menu.isOpen}
				onClick={menu.onToggle}
			>
				<UserAvatar fullName={actor.fullName} />
				{!isCollapsed && <span className="truncate font-medium">{actor.fullName}</span>}
			</button>
			{menu.isOpen && (
				<AccountMenu
					menu={menu}
					onOpenSettings={() => {
						menu.onClose();
						onOpenSettings();
					}}
				/>
			)}
		</div>
	);
}
