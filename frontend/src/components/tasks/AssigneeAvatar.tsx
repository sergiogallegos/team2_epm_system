import { ReactNode } from 'react';
import { getInitials } from '../../types/display';
import { cx } from '../ui/cx';

interface AssigneeAvatarProps {
	fullName: string | null;
}

/** A person's initials, or a dashed circle for no assignee. */
export function AssigneeAvatar({ fullName }: AssigneeAvatarProps): ReactNode {
	return (
		<span
			className={cx(
				'grid size-6.5 flex-none place-items-center rounded-full text-micro font-bold',
				fullName
					? 'bg-avatar-bg text-primary'
					: 'border-[1.5px] border-dashed border-control-border bg-white text-faint',
			)}
		>
			{fullName ? getInitials(fullName) : '–'}
		</span>
	);
}
