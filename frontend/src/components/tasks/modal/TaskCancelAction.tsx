import { ReactNode } from 'react';
import { useAction } from '../../../hooks/useAction';
import { Button } from '../../ui/Button';
import { ErrorMessage } from '../../ui/ErrorMessage';

interface TaskCancelActionProps {
	onToggleCancel: () => Promise<void>;
}

/** Restores a cancelled task to the status it had before. */
export function TaskCancelAction({ onToggleCancel }: TaskCancelActionProps): ReactNode {
	const action = useAction();

	return (
		<>
			<Button
				size="small"
				variant="secondary"
				disabled={action.busy}
				onClick={() => void action.run(onToggleCancel)}
			>
				Restore task
			</Button>
			{action.error && <ErrorMessage>{action.error}</ErrorMessage>}
		</>
	);
}
