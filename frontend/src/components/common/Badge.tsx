import { ReactNode } from 'react';
import { cx } from '../../utils/cx';

/** A small colored label, such as a health level or "2 days overdue"; colors come from tone. */
export function Badge({ tone, children }: { tone: string; children: ReactNode }): ReactNode {
	return (
		<span
			className={cx('rounded-badge px-1.5 py-0.5 text-tiny font-semibold whitespace-nowrap', tone)}
		>
			{children}
		</span>
	);
}
