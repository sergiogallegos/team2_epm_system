import { ReactNode } from 'react';
import { useAction } from '../../../hooks/useAction';
import { Button } from '../../ui/Button';
import { ErrorMessage } from '../../ui/ErrorMessage';

interface TaskCancelActionProps {
	isCancelled: boolean;
	onToggleCancel: () => Promise<void>;
}

export function TaskCancelAction({
	isCancelled,
	onToggleCancel,
}: TaskCancelActionProps): ReactNode {
	const action = useAction();

	return (
		<>
			<Button
				size="small"
				variant="secondary"
				disabled={action.busy}
				onClick={() => void action.run(onToggleCancel)}
			>
				{isCancelled ? 'Restore task' : 'Cancel task'}
			</Button>
			{action.error && <ErrorMessage>{action.error}</ErrorMessage>}
		</>
	);
}
