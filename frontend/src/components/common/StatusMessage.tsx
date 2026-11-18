import { ReactNode } from 'react';

interface StatusMessageProps {
	children: ReactNode;
}

export function StatusMessage({ children }: StatusMessageProps): ReactNode {
	return (
		<p role="status" className="my-3 text-muted">
			{children}
		</p>
	);
}
