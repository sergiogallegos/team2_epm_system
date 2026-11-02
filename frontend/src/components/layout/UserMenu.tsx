import { ReactNode, useState } from 'react';
import { useSignedInSession } from '../../hooks/useSession';
import { Button } from '../ui/Button';
import { UserAvatar } from '../ui/UserAvatar';
import { Icon } from './Icon';

/** Identity and sign-out, opened from the avatar in the top bar. */
export function UserMenu({ onOpenSettings }: { onOpenSettings: () => void }): ReactNode {
	const { actor, onSignOut } = useSignedInSession();
	const [isOpen, setIsOpen] = useState(false);

	return (
		<div className="relative">
			<button
				className="flex items-center gap-1.5 text-ink-secondary max-md:min-h-11"
				aria-label="Account menu"
				aria-expanded={isOpen}
				onClick={() => setIsOpen(!isOpen)}
			>
				<UserAvatar fullName={actor.fullName} />
				<Icon name="chevron-down" size={14} />
			</button>
			{isOpen && (
				<>
					<div className="fixed inset-0 z-20" onClick={() => setIsOpen(false)} />
					<div className="absolute top-full right-0 z-21 mt-2 w-60 rounded-button border border-line bg-white p-3 shadow-menu">
						<div className="font-medium">{actor.fullName}</div>
						<div className="mb-2.5 text-xs wrap-anywhere text-muted">{actor.email}</div>
						<Button
							className="mb-2 w-full"
							variant="secondary"
							onClick={() => {
								setIsOpen(false);
								onOpenSettings();
							}}
						>
							Settings
						</Button>
						<Button className="w-full" variant="secondary" onClick={onSignOut}>
							Sign out
						</Button>
					</div>
				</>
			)}
		</div>
	);
}
