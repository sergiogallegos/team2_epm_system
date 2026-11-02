import { ReactNode, useState } from 'react';
import { formatDateWithYear, formatShortDate } from '../../types/display';
import { Project, ProjectMetrics } from '../../types/models';
import { cx } from '../ui/cx';
import { BottomBarMetric, MetricHelp } from './BottomBarMetric';
import { ProjectStatusBadge } from './ProjectStatusBadge';

const NOT_AVAILABLE = '—';
const LATE_NOTE = 'Later than the project due date.';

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
	return dg > 0 ? `+${dg}` : String(dg).replace('-', '−');
}

function formatDateRange(metrics: ProjectMetrics | null): string {
	if (!metrics) return NOT_AVAILABLE;
	if (!metrics.startDate || !metrics.endDate) return 'NO DATES';

	return `${formatShortDate(metrics.startDate)} – ${formatShortDate(metrics.endDate)}`;
}

function ProgressValue({ pp }: { pp: number }): ReactNode {
	return (
		<span className="inline-flex items-center gap-1.5">
			<span className="h-1.5 w-14 overflow-hidden rounded-full bg-progress-track">
				<span className="block h-full bg-primary" style={{ width: `${pp}%` }} />
			</span>
			{pp}%
		</span>
	);
}

interface ScheduleMetricsProps {
	dueDate: string | null;
	metrics: ProjectMetrics | null;
}

function ScheduleMetrics({ dueDate, metrics }: ScheduleMetricsProps): ReactNode {
	const isLate = Boolean(metrics?.proy && dueDate && metrics.proy > dueDate);

	return (
		<>
			<BottomBarMetric
				label="DG"
				value={metrics ? formatDeviation(metrics.dg) : NOT_AVAILABLE}
				valueClass={scheduleClass(metrics ? metrics.dg >= 0 : undefined)}
				help={DG_HELP}
			/>
			<BottomBarMetric
				label="SPI"
				value={metrics ? metrics.spi.toFixed(2) : NOT_AVAILABLE}
				valueClass={scheduleClass(metrics ? metrics.spi >= 1 : undefined)}
				help={SPI_HELP}
			/>
			<BottomBarMetric
				label="PROY"
				value={metrics?.proy ? formatDateWithYear(metrics.proy) : NOT_AVAILABLE}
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

/** Project status, dates, and metrics. Phones show the first three until expanded. */
export function BottomBar({ project, metrics }: BottomBarProps): ReactNode {
	const [isExpanded, setIsExpanded] = useState(false);
	const optionalClass = !isExpanded && 'max-md:hidden';

	return (
		<footer className="relative flex min-h-bottombar items-center justify-between gap-4 border-t border-line bg-white px-5 font-mono text-tiny text-ink-secondary max-md:flex-col max-md:items-start max-md:gap-1 max-md:px-3 max-md:py-1.5">
			<div className="flex items-center gap-4.5 max-md:flex-wrap max-md:gap-2.5">
				<ProjectStatusBadge status={project.status} />
				<span className={cx('whitespace-nowrap', optionalClass)}>{formatDateRange(metrics)}</span>
				{project.dueDate && (
					<BottomBarMetric label="DUE" value={formatDateWithYear(project.dueDate)} />
				)}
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
