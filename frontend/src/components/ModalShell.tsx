import { ReactNode, useEffect, useRef } from 'react';
import { cx } from './ui/cx';

interface ModalShellProps {
	label: string;
	className: string;
	children: ReactNode;
	onClose: () => void;
}

/** Esc and the backdrop close it. Blurring first lets a focused field save its last edit. */
export function ModalShell({ label, className, children, onClose }: ModalShellProps): ReactNode {
	const dialog = useRef<HTMLDivElement>(null);

	useEffect(() => {
		dialog.current?.focus();

		function closeOnEscape(event: KeyboardEvent): void {
			if (event.key !== 'Escape') return;

			if (document.activeElement instanceof HTMLElement) document.activeElement.blur();

			onClose();
		}

		window.addEventListener('keydown', closeOnEscape);

		return () => window.removeEventListener('keydown', closeOnEscape);
	}, [onClose]);

	return (
		<div
			className="fixed inset-0 z-30 grid place-items-center bg-scrim p-6 max-md:p-0"
			onClick={onClose}
		>
			<div
				ref={dialog}
				className={cx(
					'max-h-full w-full overflow-auto bg-white shadow-dialog outline-none max-md:h-full max-md:max-w-none max-md:rounded-none',
					className,
				)}
				role="dialog"
				aria-modal="true"
				aria-label={label}
				tabIndex={-1}
				onClick={(event) => event.stopPropagation()}
			>
				{children}
			</div>
		</div>
	);
}
