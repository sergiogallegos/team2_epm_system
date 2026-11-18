import { ReactNode, useState } from 'react';
import { useAction } from '../../../../hooks/useAction';
import { Icon } from '../../../../components/common/Icon';
import { ConfirmPrompt } from '../../../../components/common/ConfirmPrompt';
import { ErrorMessage } from '../../../../components/common/ErrorMessage';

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
			<ConfirmPrompt
				message={
					<span className="text-danger">
						Delete this task permanently? This can&apos;t be undone.
					</span>
				}
				keepLabel="Keep task"
				confirmLabel="Delete task"
				confirmVariant="danger"
				isBusy={action.busy}
				onKeep={() => setIsConfirming(false)}
				onConfirm={() => void action.run(onDelete)}
			/>
			{action.error && <ErrorMessage>{action.error}</ErrorMessage>}
		</span>
	);
}
