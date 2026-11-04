import { ReactNode } from 'react';

interface EmptyStateProps {
	title: string;
	text: string;
	children?: ReactNode;
}

export function EmptyState({ title, text, children }: EmptyStateProps): ReactNode {
	return (
		<div className="flex flex-col items-center gap-3 px-6 py-14 text-center">
			<h2 className="text-lg font-bold">{title}</h2>
			<p className="max-w-110 text-ink-secondary">{text}</p>
			{children}
		</div>
	);
}
