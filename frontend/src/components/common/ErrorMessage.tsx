import { ReactNode } from 'react';

interface ErrorMessageProps {
	children: ReactNode;
}

export function ErrorMessage({ children }: ErrorMessageProps): ReactNode {
	return (
		<p role="alert" className="my-3 border-l-3 border-danger pl-3 font-medium text-danger">
			{children}
		</p>
	);
}
