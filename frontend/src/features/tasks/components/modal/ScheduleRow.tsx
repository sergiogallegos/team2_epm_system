import { ReactNode } from 'react';

interface ScheduleRowProps {
	label: string;
	children: ReactNode;
}

export function ScheduleRow({ label, children }: ScheduleRowProps): ReactNode {
	return (
		<div className="flex items-center justify-between gap-2">
			<span className="text-caption text-ink-secondary">{label}</span>
			{children}
		</div>
	);
}
