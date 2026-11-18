import { ReactNode } from 'react';
import { DonutSegment, formatPercent, getDonutSegments } from '../dashboard';
import { DashboardMetrics } from '../../../types/models';
import { cx } from '../../../utils/cx';
import { DashboardCard } from './DashboardCard';

/** A circumference of 100 makes each arc's dash length its percentage. */
const RADIUS = 15.915;

function StatusDonut({ segments, total }: { segments: DonutSegment[]; total: number }): ReactNode {
	return (
		<div className="relative size-34 flex-none">
			<svg viewBox="0 0 42 42" className="size-full -rotate-90" aria-hidden="true">
				<circle
					cx="21"
					cy="21"
					r={RADIUS}
					fill="none"
					strokeWidth="5"
					className="stroke-progress-track"
				/>
				{segments.map((segment) => (
					<circle
						key={segment.key}
						cx="21"
						cy="21"
						r={RADIUS}
						fill="none"
						strokeWidth="5"
						className={segment.strokeClass}
						strokeDasharray={`${segment.length} ${100 - segment.length}`}
						strokeDashoffset={-segment.offset}
					/>
				))}
			</svg>
			<span className="absolute inset-0 flex flex-col items-center justify-center">
				<strong className="text-2xl leading-none">{total}</strong>
				<span className="text-tiny text-muted uppercase">Tasks</span>
			</span>
		</div>
	);
}

interface StatusCardProps {
	metrics: Pick<DashboardMetrics, 'statusCounts'>;
	note?: string;
	scrollClass?: string;
}

export function StatusCard({
	metrics,
	note = 'Cancelled tasks not counted',
	scrollClass,
}: StatusCardProps): ReactNode {
	const segments = getDonutSegments(metrics);
	const total = segments.reduce((sum, segment) => sum + segment.count, 0);

	return (
		<DashboardCard title="Status" note={note} scrollClass={scrollClass}>
			<div className="flex flex-wrap items-center gap-6 px-5 py-5">
				<StatusDonut segments={segments} total={total} />
				<ul className="min-w-44 flex-1">
					{segments.map((segment) => (
						<li key={segment.key} className="flex items-center gap-2.5 py-1.5">
							<span className={cx('size-2.5 rounded-full', segment.dotClass)} />
							<span className="flex-1">{segment.label}</span>
							<span className="text-caption text-muted tabular-nums">
								{formatPercent(segment.count, total)}
							</span>
							<strong className="w-6 text-right tabular-nums">{segment.count}</strong>
						</li>
					))}
				</ul>
			</div>
		</DashboardCard>
	);
}
