import { ReactNode, useId } from 'react';
import { cx } from '../../utils/cx';

export interface MetricHelp {
	title: string;
	description: string;
	formula?: string;
	note?: string;
}

interface MetricTooltipProps {
	id: string;
	help: MetricHelp;
	align: 'left' | 'right';
}

function MetricTooltip({ id, help, align }: MetricTooltipProps): ReactNode {
	return (
		<span
			id={id}
			role="tooltip"
			className={cx(
				'absolute bottom-full z-20 mb-2 hidden w-72 cursor-default rounded-card border border-line bg-card p-3.5 font-sans text-xs whitespace-normal text-ink-secondary shadow-menu group-hover:block group-focus:block max-md:inset-x-3 max-md:w-auto',
				align === 'left' ? 'md:left-0' : 'md:right-0',
			)}
		>
			<strong className="block text-sm font-semibold text-ink">{help.title}</strong>
			<span className="mt-1 block">{help.description}</span>
			{help.formula && (
				<code className="mt-2 block rounded-control bg-surface px-2 py-1.5 font-mono text-tiny text-primary">
					{help.formula}
				</code>
			)}
			{help.note && <span className="mt-2 block font-semibold text-ink">{help.note}</span>}
		</span>
	);
}

interface BottomBarMetricProps {
	label?: string;
	icon?: ReactNode;
	value: ReactNode;
	valueClass?: string;
	help: MetricHelp;
	alignHelp?: 'left' | 'right';
	className?: string;
}

/** An icon, label, and value with a help cursor and a card tooltip on hover, focus, or tap. */
export function BottomBarMetric(props: BottomBarMetricProps): ReactNode {
	const { label, icon, value, valueClass = 'text-ink', help, alignHelp = 'right' } = props;
	const tooltipId = useId();

	return (
		<span
			className={cx(
				'group inline-flex cursor-help items-center gap-1 whitespace-nowrap max-md:min-h-11 md:relative',
				props.className,
			)}
			tabIndex={0}
			aria-describedby={tooltipId}
		>
			{icon}
			{label}
			<strong className={cx('inline-flex items-center gap-1 font-semibold', valueClass)}>
				{value}
			</strong>
			<MetricTooltip id={tooltipId} help={help} align={alignHelp} />
		</span>
	);
}
