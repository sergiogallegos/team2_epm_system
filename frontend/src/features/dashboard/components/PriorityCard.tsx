import { ReactNode } from 'react';
import { getBarWidth } from '../dashboard';
import { DashboardMetrics } from '../../../types/models';
import { cx } from '../../../utils/cx';
import { DashboardCard } from './DashboardCard';

export function PriorityCard({ metrics }: { metrics: DashboardMetrics }): ReactNode {
	const { high, medium, low } = metrics.priorityCounts;
	const rows = [
		{ label: 'High', count: high, barClass: 'bg-priority-high' },
		{ label: 'Medium', count: medium, barClass: 'bg-priority-medium' },
		{ label: 'Low', count: low, barClass: 'bg-priority-low' },
	];
	const largest = Math.max(high, medium, low);

	return (
		<DashboardCard title="Priority" note="Open tasks">
			<ul className="flex flex-col gap-3.5 px-5 py-4">
				{rows.map((row) => (
					<li key={row.label}>
						<div className="mb-1.5 flex justify-between">
							<span>{row.label}</span>
							<strong className="tabular-nums">{row.count}</strong>
						</div>
						<div className="h-1.5 overflow-hidden rounded-full bg-progress-track">
							<span
								className={cx('block h-full rounded-full', row.barClass)}
								style={{ width: getBarWidth(row.count, largest) }}
							/>
						</div>
					</li>
				))}
			</ul>
		</DashboardCard>
	);
}
