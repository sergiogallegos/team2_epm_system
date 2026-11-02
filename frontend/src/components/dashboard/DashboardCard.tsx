import { ReactNode } from 'react';

interface DashboardCardProps {
	title: string;
	note: string;
	children: ReactNode;
}

export function DashboardCard({ title, note, children }: DashboardCardProps): ReactNode {
	return (
		<section className="min-w-0 rounded-card border border-line bg-white">
			<header className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 border-b border-line px-5 py-3.5">
				<h2 className="font-bold">{title}</h2>
				<span className="text-xs text-muted">{note}</span>
			</header>
			{children}
		</section>
	);
}
