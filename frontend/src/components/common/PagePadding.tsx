import { ReactNode } from 'react';
import { cx } from '../../utils/cx';

interface PagePaddingProps {
	className?: string;
	children: ReactNode;
}

/** The edge spacing of full-width pages (List, Board, Dashboard, My work); className sets layout. */
export function PagePadding({ className, children }: PagePaddingProps): ReactNode {
	return <div className={cx('px-8 py-6 max-md:px-4 max-md:py-4', className)}>{children}</div>;
}
