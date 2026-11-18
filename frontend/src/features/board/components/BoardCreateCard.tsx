import { KeyboardEvent, ReactNode, useState } from 'react';
import { useAction } from '../../../hooks/useAction';
import { Button } from '../../../components/common/Button';
import { ErrorMessage } from '../../../components/common/ErrorMessage';

interface BoardCreateCardProps {
	onClose: () => void;
	onCreate: (title: string) => Promise<void>;
}

/** Enter adds and stays open for the next task; Esc cancels, as does leaving it empty. */
export function BoardCreateCard({ onClose, onCreate }: BoardCreateCardProps): ReactNode {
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
		<div className="flex flex-none flex-col gap-2 rounded-input border-[1.5px] border-primary bg-card px-3 py-2.5">
			<input
				autoFocus
				aria-label="New task title"
				className="py-0.5 font-medium outline-none"
				maxLength={120}
				placeholder="What needs to be done?"
				value={title}
				onChange={(event) => setTitle(event.target.value)}
				onKeyDown={handleKey}
				onBlur={() => title.trim() === '' && onClose()}
			/>
			{action.error && <ErrorMessage>{action.error}</ErrorMessage>}
			<div className="flex items-center justify-between gap-2">
				<span className="text-xs text-subtle">Enter to add · Esc to cancel</span>
				<Button size="small" disabled={!isReady} onClick={add}>
					Add
				</Button>
			</div>
		</div>
	);
}
