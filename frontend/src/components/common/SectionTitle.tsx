import { ReactNode } from 'react';

interface SectionTitleProps {
	children: ReactNode;
}

export function SectionTitle({ children }: SectionTitleProps): ReactNode {
	return <h2 className="mb-3 text-base font-bold">{children}</h2>;
}
