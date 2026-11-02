import { ReactNode } from 'react';
import { TaskMove } from '../../hooks/useTaskMove';

interface MoveToastMessageProps {
	move: TaskMove;
}

/** Sits above the Task modal, so a move made from there can be undone too. */
export function MoveToastMessage({ move }: MoveToastMessageProps): ReactNode {
	const { toast } = move;

	if (!toast) return null;

	return (
		<div
			role="status"
			className="fixed bottom-6 left-1/2 z-40 flex max-w-[calc(100%-32px)] -translate-x-1/2 items-center gap-3.5 rounded-input bg-toast py-2.5 pr-3 pl-4 text-caption text-white shadow-menu"
		>
			<span>{toast.message}</span>
			{toast.undoTo && (
				<button
					className="rounded-badge px-1.5 py-0.5 font-semibold whitespace-nowrap text-toast-action hover:underline max-md:min-h-11 max-md:min-w-11"
					onClick={move.onUndo}
				>
					Undo
				</button>
			)}
		</div>
	);
}
