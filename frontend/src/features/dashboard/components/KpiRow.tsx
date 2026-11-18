import { ReactNode } from 'react';
import { formatShortDate } from '../../../utils/display';
import { DashboardMetrics } from '../../../types/models';
import { cx } from '../../../utils/cx';

interface KpiProps {
	label: string;
	value: string;
	note: string;
	valueClass?: string;
}

export function Kpi({ label, value, note, valueClass = 'text-ink' }: KpiProps): ReactNode {
	return (
		<div className="min-w-0 px-5 py-4">
			<h3 className="text-tiny font-semibold tracking-wider text-ink-secondary uppercase">
				{label}
			</h3>
			<p className={cx('my-1 text-2xl font-bold tabular-nums', valueClass)}>{value}</p>
			<p className="text-xs text-muted">{note}</p>
		</div>
	);
}

function PlannedFinish({ endDate }: { endDate: string | null }): ReactNode {
	return (
		<Kpi
			label="Planned finish"
			value={formatShortDate(endDate)}
			note={`Latest due date · ${endDate?.slice(0, 4) ?? '—'}`}
		/>
	);
}

const attentionClass = (count: number, look: string): string | undefined =>
	count > 0 ? look : undefined;

export function KpiRow({ metrics }: { metrics: DashboardMetrics }): ReactNode {
	const { dg, spi, endDate, overdue, dueIn7Days, unassigned } = metrics;
	const onPlan = dg >= 0;

	return (
		<section
			aria-label="Key figures"
			className="grid grid-cols-6 divide-x divide-line rounded-card border border-line bg-card max-lg:grid-cols-3 max-lg:divide-x-0 max-md:grid-cols-2"
		>
			<PlannedFinish endDate={endDate} />
			<Kpi
				label="Deviation"
				value={`${dg > 0 ? '+' : ''}${String(dg).replace('-', '−')}%`}
				note={onPlan ? 'Ahead or on plan' : 'Behind plan'}
				valueClass={onPlan ? 'text-success' : 'text-danger'}
			/>
			<Kpi
				label="SPI (efficiency)"
				value={spi.toFixed(2)}
				note={spi >= 1 ? 'Ahead or on schedule' : 'Behind schedule'}
				valueClass={spi >= 1 ? 'text-success' : 'text-danger'}
			/>
			<Kpi
				label="Overdue"
				value={String(overdue)}
				note="Past their due date"
				valueClass={attentionClass(overdue, 'text-danger')}
			/>
			<Kpi label="Due in 7 days" value={String(dueIn7Days)} note="Open tasks" />
			<Kpi
				label="Unassigned"
				value={String(unassigned)}
				note="Open tasks with no owner"
				valueClass={attentionClass(unassigned, 'text-warning')}
			/>
		</section>
	);
}
