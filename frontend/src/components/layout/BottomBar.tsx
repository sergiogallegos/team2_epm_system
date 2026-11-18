import { ReactNode, useState } from 'react';
import { formatDateWithYear, formatShortDate } from '../../utils/display';
import { Project, ProjectMetrics } from '../../types/models';
import { cx } from '../../utils/cx';
import { BottomBarMetric, MetricHelp } from './BottomBarMetric';
import { Icon } from '../common/Icon';

const NOT_AVAILABLE = '—';
const LATE_NOTE = 'Later than the project due date.';

const DURATION_HELP: MetricHelp = {
	title: 'Project duration',
	description: 'From the earliest task start to the latest task due date.',
};
const PP_HELP: MetricHelp = {
	title: 'Weighted Progress (PP)',
	description: 'Real progress, weighting each task by its duration.',
	formula: 'Σ (Progress × Duration) / Total Duration',
};
const DG_HELP: MetricHelp = {
	title: 'Global Deviation (DG)',
	description: '% difference between actual and planned progress.',
	formula: 'Actual % − Planned %',
};
const SPI_HELP: MetricHelp = {
	title: 'Schedule Performance Index (SPI)',
	description: 'Schedule efficiency. Above 1.00 means ahead of schedule.',
	formula: 'Earned Value (EV) / Planned Value (PV)',
};
const PROY_HELP: MetricHelp = {
	title: 'Projected End (PROY)',
	description: 'Estimated finish date at the current pace.',
	formula: 'Today + (Remaining Work / SPI)',
};

function scheduleClass(isOnPlan: boolean | undefined): string | undefined {
	if (isOnPlan === undefined) return undefined;

	return isOnPlan ? 'text-success' : 'text-danger';
}

function formatDeviation(dg: number): string {
	return `${dg > 0 ? `+${dg}` : String(dg).replace('-', '−')}%`;
}

function formatDateRange(metrics: ProjectMetrics | null): string {
	if (!metrics) return NOT_AVAILABLE;
	if (!metrics.startDate || !metrics.endDate) return 'NO DATES';

	return `${formatShortDate(metrics.startDate)} – ${formatShortDate(metrics.endDate)}`;
}

function durationHelp(metrics: ProjectMetrics | null): MetricHelp {
	if (!metrics?.startDate || !metrics.endDate) return DURATION_HELP;

	const range = `${formatDateWithYear(metrics.startDate)} – ${formatDateWithYear(metrics.endDate)}`;

	return { ...DURATION_HELP, note: range };
}

function ProgressValue({ pp }: { pp: number }): ReactNode {
	return (
		<span className="inline-flex items-center gap-1.5">
			<span className="h-1.5 w-28 overflow-hidden rounded-full bg-progress-track max-md:w-20">
				<span className="block h-full bg-primary" style={{ width: `${pp}%` }} />
			</span>
			{pp}%
		</span>
	);
}

function ProyBadge({ date, isLate }: { date: string; isLate: boolean }): ReactNode {
	return (
		<span
			className={cx(
				'inline-flex items-center gap-1 rounded-badge border px-1.5 py-0.5',
				isLate ? 'border-danger-border bg-danger-bg' : 'border-line bg-surface',
			)}
		>
			<Icon name="calendar" size={12} />
			{date}
		</span>
	);
}

function SpiValue({ spi }: { spi: number }): ReactNode {
	return (
		<>
			{spi.toFixed(2)}
			<Icon name={spi >= 1 ? 'trending-up' : 'trending-down'} size={14} />
		</>
	);
}

interface ScheduleMetricsProps {
	dueDate: string | null;
	metrics: ProjectMetrics | null;
}

function ScheduleMetrics({ dueDate, metrics }: ScheduleMetricsProps): ReactNode {
	const isLate = Boolean(metrics?.proy && dueDate && metrics.proy > dueDate);
	const dgClass = scheduleClass(metrics ? metrics.dg >= 0 : undefined);
	const isSpiOnPlan = metrics ? metrics.spi >= 1 : undefined;

	return (
		<>
			<BottomBarMetric
				icon={<span className={cx('size-2 rounded-full bg-current', dgClass ?? 'text-faint')} />}
				label="DG"
				value={metrics ? formatDeviation(metrics.dg) : NOT_AVAILABLE}
				valueClass={dgClass}
				help={DG_HELP}
			/>
			<BottomBarMetric
				label="SPI"
				value={metrics ? <SpiValue spi={metrics.spi} /> : NOT_AVAILABLE}
				valueClass={scheduleClass(isSpiOnPlan)}
				help={SPI_HELP}
			/>
			<BottomBarMetric
				label="PROY"
				value={
					metrics?.proy ? (
						<ProyBadge date={formatDateWithYear(metrics.proy)} isLate={isLate} />
					) : (
						NOT_AVAILABLE
					)
				}
				valueClass={isLate ? 'text-danger' : undefined}
				help={isLate ? { ...PROY_HELP, note: LATE_NOTE } : PROY_HELP}
			/>
		</>
	);
}

interface BottomBarProps {
	project: Project;
	metrics: ProjectMetrics | null;
}

/** Project dates and metrics. Phones show progress until expanded. */
export function BottomBar({ project, metrics }: BottomBarProps): ReactNode {
	const [isExpanded, setIsExpanded] = useState(false);
	const optionalClass = !isExpanded && 'max-md:hidden';

	return (
		<footer className="relative flex min-h-bottombar items-center justify-between gap-4 border-t border-line bg-card px-5 font-mono text-tiny text-ink-secondary max-md:flex-col max-md:items-start max-md:gap-1 max-md:px-3 max-md:py-1.5">
			<div className="flex items-center gap-4.5 max-md:flex-wrap max-md:gap-2.5">
				<BottomBarMetric
					icon={<Icon name="calendar" size={14} />}
					value={formatDateRange(metrics)}
					valueClass="font-normal text-ink-secondary"
					help={durationHelp(metrics)}
					alignHelp="left"
					className={cx(optionalClass)}
				/>
				<BottomBarMetric
					label="PP"
					value={metrics ? <ProgressValue pp={metrics.pp} /> : NOT_AVAILABLE}
					help={PP_HELP}
					alignHelp="left"
				/>
				<button
					className="min-h-11 px-2 text-primary md:hidden"
					onClick={() => setIsExpanded(!isExpanded)}
				>
					{isExpanded ? 'Less' : 'More'}
				</button>
			</div>
			<div
				className={cx('flex items-center gap-4.5 max-md:flex-wrap max-md:gap-2.5', optionalClass)}
			>
				<ScheduleMetrics dueDate={project.dueDate} metrics={metrics} />
			</div>
		</footer>
	);
}
