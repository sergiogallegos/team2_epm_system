import { ReactNode } from 'react';
import { Icon } from './layout/Icon';
import { ModalShell } from './ModalShell';
import { IconButton } from './ui/IconButton';

interface ModalProps {
	title: string;
	children: ReactNode;
	onClose: () => void;
}

/** A standard small dialog with a title and close button. */
export function Modal({ title, children, onClose }: ModalProps): ReactNode {
	return (
		<ModalShell label={title} className="max-w-130 rounded-dialog p-6" onClose={onClose}>
			<div className="mb-2 flex items-center justify-between">
				<h2 className="text-base font-bold">{title}</h2>
				<IconButton aria-label="Close" onClick={onClose}>
					<Icon name="close" />
				</IconButton>
			</div>
			{children}
		</ModalShell>
	);
}
