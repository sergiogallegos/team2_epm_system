import { ReactEventHandler, ReactNode } from 'react';

interface DisclosureProps {
	summary: string;
	children: ReactNode;
	onToggle?: ReactEventHandler<HTMLDetailsElement>;
}

export function Disclosure({ summary, children, onToggle }: DisclosureProps): ReactNode {
	return (
		<details className="mt-3.5 border-t border-line pt-3.5" onToggle={onToggle}>
			<summary className="font-medium">{summary}</summary>
			{children}
		</details>
	);
}
