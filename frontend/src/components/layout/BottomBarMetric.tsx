import { ReactNode } from 'react';
import { cx } from '../ui/cx';

interface BottomBarMetricProps {
	label: string;
	value: string;
	title?: string;
}

/** A label and value; a title adds the help cursor and hover explanation. */
export function BottomBarMetric({ label, value, title }: BottomBarMetricProps): ReactNode {
	return (
		<span className={cx('whitespace-nowrap', title && 'cursor-help')} title={title}>
			{label}
			<strong className="ml-1 font-semibold text-ink">{value}</strong>
		</span>
	);
}
