import { ReactNode, useState } from 'react';
import { useSignedInSession } from '../../hooks/useSession';
import { Button } from '../ui/Button';
import { UserAvatar } from '../ui/UserAvatar';
import { cx } from '../ui/cx';

interface SidebarUserProps {
	isCollapsed: boolean;
	onOpenSettings: () => void;
}

interface AccountMenuProps {
	onClose: () => void;
	onOpenSettings: () => void;
}

/** Opens above the sidebar's user row. */
function AccountMenu({ onClose, onOpenSettings }: AccountMenuProps): ReactNode {
	const { actor, onSignOut } = useSignedInSession();

	return (
		<>
			<div className="fixed inset-0 z-20" onClick={onClose} />
			<div className="absolute bottom-full left-2 z-21 mb-2 w-60 rounded-button border border-line bg-card p-3 shadow-menu">
				<div className="font-medium">{actor.fullName}</div>
				<div className="mb-2.5 text-xs wrap-anywhere text-muted">{actor.email}</div>
				<Button className="mb-2 w-full" variant="secondary" onClick={onOpenSettings}>
					Settings
				</Button>
				<Button className="w-full" variant="secondary" onClick={onSignOut}>
					Log out
				</Button>
			</div>
		</>
	);
}

/** The signed-in user's name, opening a menu with Settings and Log out. */
export function SidebarUser({ isCollapsed, onOpenSettings }: SidebarUserProps): ReactNode {
	const { actor } = useSignedInSession();
	const [isOpen, setIsOpen] = useState(false);

	return (
		<div className="relative border-t border-line">
			<button
				className={cx(
					'flex w-full items-center gap-2.5 py-3 text-left hover:bg-hover max-md:min-h-11',
					isCollapsed ? 'justify-center' : 'px-4',
				)}
				aria-label={isCollapsed ? `Account menu for ${actor.fullName}` : undefined}
				aria-expanded={isOpen}
				onClick={() => setIsOpen(!isOpen)}
			>
				<UserAvatar fullName={actor.fullName} />
				{!isCollapsed && <span className="truncate font-medium">{actor.fullName}</span>}
			</button>
			{isOpen && (
				<AccountMenu
					onClose={() => setIsOpen(false)}
					onOpenSettings={() => {
						setIsOpen(false);
						onOpenSettings();
					}}
				/>
			)}
		</div>
	);
}
