import { ReactNode } from 'react';

interface SidebarScrimProps {
	onClose: () => void;
}

/** Dims the page behind the drawer on narrow screens. */
export function SidebarScrim({ onClose }: SidebarScrimProps): ReactNode {
	return (
		<div
			className="fixed inset-x-0 top-topbar bottom-0 z-24 bg-scrim lg:hidden"
			onClick={onClose}
		/>
	);
}
