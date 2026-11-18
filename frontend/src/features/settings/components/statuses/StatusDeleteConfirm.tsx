import { ReactNode } from 'react';
import { ConfirmPrompt } from '../../../../components/common/ConfirmPrompt';

interface StatusDeleteConfirmProps {
	message: string;
	onConfirm: () => void;
	onCancel: () => void;
}

/** The shared confirmation inside a warning box, because deleting moves this status's tasks. */
export function StatusDeleteConfirm(props: StatusDeleteConfirmProps): ReactNode {
	return (
		<div
			role="alert"
			className="mt-2.5 rounded-control border border-danger-border bg-danger-bg px-3 py-2"
		>
			<ConfirmPrompt
				className="justify-between"
				message={props.message}
				keepLabel="Keep status"
				confirmLabel="Delete status"
				confirmVariant="danger"
				size="small"
				onKeep={props.onCancel}
				onConfirm={props.onConfirm}
			/>
		</div>
	);
}
