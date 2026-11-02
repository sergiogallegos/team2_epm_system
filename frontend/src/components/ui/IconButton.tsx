import { ButtonHTMLAttributes, ReactNode } from 'react';
import { cx } from './cx';

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
	'aria-label': string;
}

/** Icon-only buttons must name their action for screen readers. */
export function IconButton({ className, ...props }: IconButtonProps): ReactNode {
	return (
		<button
			className={cx(
				'inline-grid size-7.5 place-items-center rounded-control text-muted hover:bg-hover hover:text-ink max-md:size-11',
				className,
			)}
			{...props}
		/>
	);
}
