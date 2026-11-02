import { ButtonHTMLAttributes, ReactNode } from 'react';
import { cx } from './cx';

const VARIANT_CLASSES = {
	primary: cx('border-primary bg-primary text-white enabled:hover:bg-primary-hover'),
	secondary: cx('border-line bg-white text-ink enabled:hover:bg-surface'),
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
	variant?: keyof typeof VARIANT_CLASSES;
}

export function Button({ variant = 'primary', className, ...props }: ButtonProps): ReactNode {
	return (
		<button
			className={cx(
				'rounded-input border px-3.5 py-2.5 font-medium disabled:opacity-55',
				VARIANT_CLASSES[variant],
				className,
			)}
			{...props}
		/>
	);
}
