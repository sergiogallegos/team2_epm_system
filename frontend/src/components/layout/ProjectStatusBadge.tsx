import { ReactNode } from 'react';
import { cx } from '../ui/cx';

interface ProjectStatusBadgeProps {
	status: string;
}

export function ProjectStatusBadge({ status }: ProjectStatusBadgeProps): ReactNode {
	return (
		<span
			className={cx(
				'rounded-badge border px-2 py-0.5 font-semibold',
				status === 'COMPLETED'
					? 'border-success-border bg-success-bg text-success'
					: 'border-primary-border bg-primary-tint text-primary',
			)}
		>
			{status}
		</span>
	);
}
