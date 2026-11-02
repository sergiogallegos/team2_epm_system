import { ReactNode, useEffect, useRef } from 'react';
import { Icon } from './layout/Icon';
import { IconButton } from './ui/IconButton';

interface ModalProps {
	title: string;
	children: ReactNode;
	onClose: () => void;
}

/** Esc, the close button, and the backdrop all close it. */
export function Modal({ title, children, onClose }: ModalProps): ReactNode {
	const dialog = useRef<HTMLDivElement>(null);

	useEffect(() => {
		dialog.current?.focus();

		function closeOnEscape(event: KeyboardEvent): void {
			if (event.key === 'Escape') onClose();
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
				className="max-h-full w-full max-w-130 overflow-auto rounded-dialog bg-white p-6 shadow-dialog outline-none max-md:h-full max-md:max-w-none max-md:rounded-none"
				role="dialog"
				aria-modal="true"
				aria-label={title}
				tabIndex={-1}
				onClick={(event) => event.stopPropagation()}
			>
				<div className="mb-2 flex items-center justify-between">
					<h2 className="text-base font-bold">{title}</h2>
					<IconButton aria-label="Close" onClick={onClose}>
						<Icon name="close" />
					</IconButton>
				</div>
				{children}
			</div>
		</div>
	);
}
