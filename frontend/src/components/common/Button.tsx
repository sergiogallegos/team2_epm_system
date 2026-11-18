import { ButtonHTMLAttributes, ReactNode } from 'react';
import { cx } from '../../utils/cx';

const VARIANT_CLASSES = {
	primary: cx('border-primary bg-primary text-white enabled:hover:bg-primary-hover'),
	secondary: cx('border-line bg-card text-ink enabled:hover:bg-surface'),
	danger: cx('border-danger bg-danger text-white'),
};

const SIZE_CLASSES = {
	regular: cx('rounded-input py-2.5 font-medium'),
	small: cx('flex items-center gap-1.5 rounded-control py-1.75 font-semibold'),
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
	variant?: keyof typeof VARIANT_CLASSES;
	size?: keyof typeof SIZE_CLASSES;
}

/** Look is chosen by variant and size: utility overrides lose to these classes in CSS order. */
export function Button({
	variant = 'primary',
	size = 'regular',
	className,
	...props
}: ButtonProps): ReactNode {
	return (
		<button
			className={cx(
				'border px-3.5 disabled:opacity-55',
				VARIANT_CLASSES[variant],
				SIZE_CLASSES[size],
				className,
			)}
			{...props}
		/>
	);
}
