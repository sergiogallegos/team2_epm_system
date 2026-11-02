import { ReactNode } from 'react';
import { getInitials } from '../../types/display';

interface UserAvatarProps {
	fullName: string;
}

export function UserAvatar({ fullName }: UserAvatarProps): ReactNode {
	return (
		<span className="grid size-7 flex-none place-items-center rounded-full bg-primary text-micro font-bold text-white">
			{getInitials(fullName)}
		</span>
	);
}
