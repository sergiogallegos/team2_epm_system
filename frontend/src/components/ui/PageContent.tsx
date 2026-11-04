import { ReactNode } from 'react';

interface PageContentProps {
	children: ReactNode;
}

export function PageContent({ children }: PageContentProps): ReactNode {
	return <div className="mx-auto max-w-275 px-7 py-8 max-md:px-4 max-md:py-5">{children}</div>;
}
