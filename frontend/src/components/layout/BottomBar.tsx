import { ReactNode, useState } from 'react';
import { formatDateWithYear } from '../../types/display';
import { Project } from '../../types/models';
import { cx } from '../ui/cx';
import { BottomBarMetric } from './BottomBarMetric';
import { ProjectStatusBadge } from './ProjectStatusBadge';

const NOT_AVAILABLE = '—';
const METRIC_HELP = 'Available once project metrics are calculated.';

const METRICS = [
	{ label: 'DG', title: `Global Deviation. ${METRIC_HELP}` },
	{ label: 'SPI', title: `Schedule Performance Index. ${METRIC_HELP}` },
	{ label: 'PROY', title: `Projected End. ${METRIC_HELP}` },
];

interface BottomBarProps {
	project: Project;
}

/** Status and due date are real. Metrics stay as placeholders until the metrics endpoint exists. */
export function BottomBar({ project }: BottomBarProps): ReactNode {
	const [isExpanded, setIsExpanded] = useState(false);
	const optionalClass = !isExpanded && 'max-md:hidden';

	return (
		<footer className="flex min-h-bottombar items-center justify-between gap-4 border-t border-line bg-white px-5 font-mono text-tiny text-ink-secondary max-md:flex-col max-md:items-start max-md:gap-1 max-md:px-3 max-md:py-1.5">
			<div className="flex items-center gap-4.5 max-md:flex-wrap max-md:gap-2.5">
				<ProjectStatusBadge status={project.status} />
				<span className={cx('whitespace-nowrap', optionalClass)}>{NOT_AVAILABLE}</span>
				{project.dueDate && (
					<BottomBarMetric label="DUE" value={formatDateWithYear(project.dueDate)} />
				)}
				<BottomBarMetric
					label="PP"
					value={NOT_AVAILABLE}
					title={`Weighted Progress. ${METRIC_HELP}`}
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
				{METRICS.map((metric) => (
					<BottomBarMetric key={metric.label} value={NOT_AVAILABLE} {...metric} />
				))}
			</div>
		</footer>
	);
}
