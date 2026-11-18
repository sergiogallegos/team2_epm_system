import { ReactNode } from 'react';
import { cx } from '../../../utils/cx';

/** The project Dashboard's long lists: about six rows, then they scroll. */
export const DASHBOARD_LIST_SCROLL = 'max-h-96';

/** My work fills the window on desktop, so its lists fill their row; stacked, they're capped. */
export const FILL_ROW_SCROLL = 'max-lg:max-h-96';

interface DashboardCardProps {
	title: string;
	note: string;
	/**
	 * Makes the content scroll under a fixed header, sized by these classes: a cap such as `max-h-80`,
	 * or filling a grid row. Lists that grow with the project use it.
	 */
	scrollClass?: string;
	children: ReactNode;
}

export function DashboardCard({
	title,
	note,
	scrollClass,
	children,
}: DashboardCardProps): ReactNode {
	return (
		<section
			className={cx(
				'min-w-0 rounded-card border border-line bg-card',
				scrollClass !== undefined && 'flex min-h-0 flex-col',
			)}
		>
			<header className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 border-b border-line px-5 py-3.5">
				<h2 className="font-bold">{title}</h2>
				<span className="text-xs text-muted">{note}</span>
			</header>
			{scrollClass === undefined ? (
				children
			) : (
				<div className={cx('min-h-0 flex-1 overflow-y-auto', scrollClass)}>{children}</div>
			)}
		</section>
	);
}
