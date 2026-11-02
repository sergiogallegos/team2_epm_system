import { ReactNode, useId } from 'react';
import { cx } from '../ui/cx';

export interface MetricHelp {
	title: string;
	description: string;
	formula: string;
	note?: string;
}

interface BottomBarMetricProps {
	label: string;
	value: ReactNode;
	valueClass?: string;
	help?: MetricHelp;
	alignHelp?: 'left' | 'right';
}

/** A label and value. Help adds the help cursor and a tooltip on hover, focus, or tap. */
export function BottomBarMetric(props: BottomBarMetricProps): ReactNode {
	const { label, value, valueClass = 'text-ink', help, alignHelp = 'right' } = props;
	const tooltipId = useId();

	return (
		<span
			className={cx(
				'group inline-flex items-center gap-1 whitespace-nowrap md:relative',
				help && 'cursor-help max-md:min-h-11',
			)}
			tabIndex={help ? 0 : undefined}
			aria-describedby={help ? tooltipId : undefined}
		>
			{label}
			<strong className={cx('font-semibold', valueClass)}>{value}</strong>
			{help && (
				<span
					id={tooltipId}
					role="tooltip"
					className={cx(
						'absolute bottom-full z-20 mb-2 hidden w-72 cursor-default rounded-control bg-toast p-3 font-sans text-xs whitespace-normal text-white shadow-menu group-hover:block group-focus:block max-md:inset-x-3 max-md:w-auto',
						alignHelp === 'left' ? 'md:left-0' : 'md:right-0',
					)}
				>
					<strong className="block font-semibold">{help.title}</strong>
					<span className="mt-1 block">{help.description}</span>
					<code className="mt-1.5 block font-mono text-tiny text-toast-action">{help.formula}</code>
					{help.note && <span className="mt-1.5 block font-semibold">{help.note}</span>}
				</span>
			)}
		</span>
	);
}
