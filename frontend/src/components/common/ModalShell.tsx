import { KeyboardEvent as ReactKeyboardEvent, ReactNode, useEffect, useRef } from 'react';
import { cx } from '../../utils/cx';

interface ModalShellProps {
	label: string;
	className: string;
	children: ReactNode;
	onClose: () => void;
}

const FOCUSABLE =
	'button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [href], [tabindex="0"]';

/** Tab wraps inside the dialog instead of reaching the page behind it. */
function keepFocusInside(event: ReactKeyboardEvent<HTMLDivElement>): void {
	// A dialog nested inside this one has already wrapped focus.
	if (event.key !== 'Tab' || event.defaultPrevented) return;

	const items = [...event.currentTarget.querySelectorAll<HTMLElement>(FOCUSABLE)];
	const first = items[0];
	const last = items[items.length - 1];
	const active = document.activeElement;

	if (!first || !last) return;

	if (event.shiftKey && (active === first || active === event.currentTarget)) {
		last.focus();
		event.preventDefault();
	} else if (!event.shiftKey && active === last) {
		first.focus();
		event.preventDefault();
	}
}

/** Closing returns focus to whatever opened the dialog, if it is still on the page. */
function useReturnFocus(): void {
	useEffect(() => {
		const opener = document.activeElement;

		return () => {
			if (opener instanceof HTMLElement && opener.isConnected) opener.focus();
		};
	}, []);
}

/** Esc and the backdrop close it. Blurring first lets a focused field save its last edit. */
export function ModalShell({ label, className, children, onClose }: ModalShellProps): ReactNode {
	const dialog = useRef<HTMLDivElement>(null);

	// Before the dialog takes focus, so it records the opener.
	useReturnFocus();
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
					'max-h-full w-full overflow-auto bg-card shadow-dialog outline-none max-md:h-full max-md:max-w-none max-md:rounded-none',
					className,
				)}
				role="dialog"
				aria-modal="true"
				aria-label={label}
				tabIndex={-1}
				onClick={(event) => event.stopPropagation()}
				onKeyDown={keepFocusInside}
			>
				{children}
			</div>
		</div>
	);
}
