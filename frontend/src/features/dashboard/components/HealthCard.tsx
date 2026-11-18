import { ReactNode } from 'react';
import { getDashboardSummary } from '../dashboard';
import { DashboardMetrics, HealthLabel } from '../../../types/models';
import { cx } from '../../../utils/cx';

export const HEALTH_CLASSES: Record<HealthLabel, { score: string; badge: string }> = {
	HEALTHY: { score: 'text-success', badge: 'bg-success-bg text-success' },
	'AT RISK': { score: 'text-warning', badge: 'bg-warning-bg text-warning' },
	CRITICAL: { score: 'text-danger', badge: 'bg-danger-bg text-danger' },
};

function HealthProgress({ pp, planned }: { pp: number; planned: number }): ReactNode {
	return (
		<>
			<div
				className="relative mt-4 h-2 rounded-full bg-progress-track"
				role="img"
				aria-label={`${pp}% done, ${planned}% planned by today`}
			>
				<span className="block h-full rounded-full bg-primary" style={{ width: `${pp}%` }} />
				<span
					data-planned-marker
					className="absolute -top-1 h-4 w-0.5 bg-ink"
					style={{ left: `${planned}%` }}
				/>
			</div>
			<div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-caption text-ink-secondary">
				<span className="flex items-center gap-1.5">
					<span className="size-2.5 rounded-xs bg-primary" />
					Done {pp}%
				</span>
				<span className="flex items-center gap-1.5">
					<span className="h-3 w-0.5 bg-ink" />
					Planned by today {planned}%
				</span>
				<span className="text-muted md:ml-auto">Weighted by task duration</span>
			</div>
		</>
	);
}

export function HealthCard({ metrics }: { metrics: DashboardMetrics }): ReactNode {
	const { health, healthLabel, pp, planned } = metrics;
	const look = HEALTH_CLASSES[healthLabel];

	return (
		<section className="rounded-card border border-line bg-card px-6 py-5">
			<div className="flex flex-wrap items-center gap-x-7 gap-y-3">
				<div>
					<h2 className="text-tiny font-semibold tracking-wider text-ink-secondary uppercase">
						Health score
					</h2>
					<div className="flex items-center gap-3">
						<span className={cx('text-5xl font-bold tabular-nums', look.score)}>{health}</span>
						<span className={cx('rounded-badge px-2 py-0.5 text-tiny font-bold', look.badge)}>
							{healthLabel}
						</span>
					</div>
				</div>
				<p className="min-w-0 flex-1 basis-80 text-lg">{getDashboardSummary(metrics)}</p>
			</div>
			<HealthProgress pp={pp} planned={planned} />
		</section>
	);
}
