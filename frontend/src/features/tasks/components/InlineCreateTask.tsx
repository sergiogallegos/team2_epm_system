import { KeyboardEvent, ReactNode, useState } from 'react';
import { useAction } from '../../../hooks/useAction';
import { Button } from '../../../components/common/Button';
import { ErrorMessage } from '../../../components/common/ErrorMessage';

interface InlineCreateTaskProps {
	onClose: () => void;
	onCreate: (title: string) => Promise<void>;
}

/** Enter adds and keeps the row open for the next task; Esc cancels. */
export function InlineCreateTask({ onClose, onCreate }: InlineCreateTaskProps): ReactNode {
	const [title, setTitle] = useState('');
	const action = useAction();
	const isReady = title.trim() !== '' && !action.busy;

	function add(): void {
		if (!isReady) return;

		void action.run(async () => {
			await onCreate(title.trim());
			setTitle('');
		});
	}

	function handleKey(event: KeyboardEvent): void {
		if (event.key === 'Enter') add();

		if (event.key === 'Escape') onClose();
	}

	return (
		<div className="border-t border-line-row bg-input-tint px-5 py-2.5">
			<div className="flex items-center gap-3">
				<input
					autoFocus
					aria-label="New task title"
					className="min-w-0 flex-1 rounded-control border-[1.5px] border-primary bg-card px-3 py-1.75"
					maxLength={120}
					placeholder="What needs to be done?"
					value={title}
					onChange={(event) => setTitle(event.target.value)}
					onKeyDown={handleKey}
				/>
				<Button disabled={!isReady} onClick={add}>
					Add
				</Button>
				<Button variant="secondary" onClick={onClose}>
					Cancel
				</Button>
			</div>
			{action.error && <ErrorMessage>{action.error}</ErrorMessage>}
		</div>
	);
}
