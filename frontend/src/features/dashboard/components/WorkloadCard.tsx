import { ReactNode } from 'react';
import { getBarWidth } from '../dashboard';
import { DashboardMetrics } from '../../../types/models';
import { AssigneeAvatar } from '../../../components/common/AssigneeAvatar';
import { cx } from '../../../utils/cx';
import { DASHBOARD_LIST_SCROLL, DashboardCard } from './DashboardCard';

export function WorkloadCard({ metrics }: { metrics: DashboardMetrics }): ReactNode {
	const { workload } = metrics;
	const largest = Math.max(0, ...workload.map((entry) => entry.hoursLeft));

	return (
		<DashboardCard
			title="Workload"
			note="Open tasks · estimated hours left"
			scrollClass={DASHBOARD_LIST_SCROLL}
		>
			<ul className="flex flex-col gap-3.5 px-5 py-4">
				{workload.map((entry) => (
					<li key={entry.userId ?? 'unassigned'}>
						<div className="mb-1.5 flex items-center gap-2.5">
							<AssigneeAvatar fullName={entry.fullName} />
							<span className={cx('min-w-0 flex-1 truncate', !entry.fullName && 'text-muted')}>
								{entry.fullName ?? 'Unassigned'}
							</span>
							<span className="flex-none text-caption text-ink-secondary tabular-nums">
								{entry.openTasks} open · {entry.hoursLeft}h
							</span>
						</div>
						<div className="h-1.5 overflow-hidden rounded-full bg-progress-track">
							<span
								className={cx(
									'block h-full rounded-full',
									entry.fullName ? 'bg-primary' : 'bg-control-border',
								)}
								style={{ width: getBarWidth(entry.hoursLeft, largest) }}
							/>
						</div>
					</li>
				))}
			</ul>
		</DashboardCard>
	);
}
