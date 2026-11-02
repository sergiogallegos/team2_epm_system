import { ReactNode } from 'react';

interface TaskListSummaryProps {
	isShowingCancelled: boolean;
	taskCount: number;
	onToggleCancelled: (isShowing: boolean) => void;
}

export function TaskListSummary(props: TaskListSummaryProps): ReactNode {
	return (
		<div className="flex items-center gap-4 text-caption">
			<label className="flex items-center gap-2 text-ink-secondary select-none">
				<input
					className="size-4 accent-primary"
					type="checkbox"
					checked={props.isShowingCancelled}
					onChange={(event) => props.onToggleCancelled(event.target.checked)}
				/>
				Show cancelled
			</label>
			<span className="text-muted">
				{props.taskCount} {props.taskCount === 1 ? 'task' : 'tasks'}
			</span>
		</div>
	);
}
