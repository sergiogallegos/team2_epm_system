import { ReactNode } from 'react';

interface PageTitleProps {
	children: ReactNode;
}

export function PageTitle({ children }: PageTitleProps): ReactNode {
	return <h1 className="mb-1 text-2xl font-bold tracking-tight">{children}</h1>;
}
