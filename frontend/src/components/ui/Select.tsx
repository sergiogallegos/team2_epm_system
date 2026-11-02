import { ReactNode, SelectHTMLAttributes } from 'react';
import { Icon } from '../layout/Icon';
import { cx } from './cx';

const VARIANTS = {
	field: {
		wrapper: cx('relative mt-1 block w-full'),
		select: cx(
			'block w-full rounded-input border border-line-strong bg-white py-2.5 pl-2.5 font-normal',
		),
	},
	inline: { wrapper: cx('relative inline-flex w-fit'), select: '' },
};

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
	variant?: keyof typeof VARIANTS;
}

/**
 * A native select with the design's chevron. The inline variant takes its look from className,
 * which must leave right padding to this component so text never runs under the chevron.
 */
export function Select({ variant = 'field', className, ...props }: SelectProps): ReactNode {
	const styles = VARIANTS[variant];

	return (
		<span className={styles.wrapper}>
			<select
				className={cx('w-full appearance-none pr-8 disabled:opacity-60', styles.select, className)}
				{...props}
			/>
			<span className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-muted">
				<Icon name="chevron-down" size={12} />
			</span>
		</span>
	);
}
