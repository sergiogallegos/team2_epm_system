import { ReactNode } from 'react';
import { PROJECT_ROLE_LABELS, ProjectRole } from '../../types/models';
import { cx } from '../../utils/cx';

const ROLE_CLASSES: Record<ProjectRole, string> = {
	OWNER: cx('border-role-owner-border bg-role-owner-bg text-role-owner'),
	MANAGER: cx('border-primary-border bg-primary-tint text-primary'),
	MEMBER: cx('border-line-dashed bg-role-member-bg text-ink-secondary'),
};

interface RoleBadgeProps {
	role: ProjectRole;
}

export function RoleBadge({ role }: RoleBadgeProps): ReactNode {
	return (
		<span
			className={cx(
				'rounded-full border px-2.5 py-0.5 text-tiny font-semibold',
				ROLE_CLASSES[role],
			)}
		>
			{PROJECT_ROLE_LABELS[role]}
		</span>
	);
}
