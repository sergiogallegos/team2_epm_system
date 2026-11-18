import { ReactNode } from 'react';
import { cx } from '../../utils/cx';

interface CardProps {
	children: ReactNode;
	className?: string;
}

export function Card({ children, className }: CardProps): ReactNode {
	return (
		<section className={cx('my-3.5 rounded-card border border-line bg-card p-4.5', className)}>
			{children}
		</section>
	);
}
