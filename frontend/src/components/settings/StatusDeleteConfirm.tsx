import { ReactNode } from 'react';
import { Button } from '../ui/Button';

interface StatusDeleteConfirmProps {
	message: string;
	onConfirm: () => void;
	onCancel: () => void;
}

export function StatusDeleteConfirm(props: StatusDeleteConfirmProps): ReactNode {
	return (
		<div
			role="alert"
			className="mt-2.5 flex flex-wrap items-center justify-between gap-3 rounded-control border border-danger-border bg-danger-bg px-3 py-2 text-caption"
		>
			<span>{props.message}</span>
			<span className="flex items-center gap-2">
				<Button size="small" variant="secondary" onClick={props.onCancel}>
					Keep status
				</Button>
				<Button size="small" variant="danger" onClick={props.onConfirm}>
					Delete status
				</Button>
			</span>
		</div>
	);
}
