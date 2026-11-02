import { ReactNode, useState } from 'react';
import { useAction } from '../../../hooks/useAction';
import { Icon } from '../../layout/Icon';
import { Button } from '../../ui/Button';
import { ErrorMessage } from '../../ui/ErrorMessage';

interface TaskDeleteActionProps {
	onDelete: () => Promise<void>;
}

/** Deleting asks for confirmation in place. */
export function TaskDeleteAction({ onDelete }: TaskDeleteActionProps): ReactNode {
	const [isConfirming, setIsConfirming] = useState(false);
	const action = useAction();

	if (!isConfirming)
		return (
			<button
				className="flex items-center gap-1.5 font-medium text-danger"
				onClick={() => setIsConfirming(true)}
			>
				<Icon name="trash" size={14} />
				Delete
			</button>
		);

	return (
		<span className="flex flex-wrap items-center gap-2.5">
			<span className="text-caption text-danger">
				Delete this task permanently? This can&apos;t be undone.
			</span>
			<Button variant="secondary" onClick={() => setIsConfirming(false)}>
				Keep task
			</Button>
			<Button variant="danger" disabled={action.busy} onClick={() => void action.run(onDelete)}>
				Delete task
			</Button>
			{action.error && <ErrorMessage>{action.error}</ErrorMessage>}
		</span>
	);
}
