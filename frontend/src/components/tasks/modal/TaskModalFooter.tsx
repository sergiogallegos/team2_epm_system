import { ReactNode } from 'react';
import { TaskCancelAction } from './TaskCancelAction';
import { TaskDeleteAction } from './TaskDeleteAction';

interface TaskModalFooterProps {
	canManage: boolean;
	isCancelled: boolean;
	onToggleCancel: () => Promise<void>;
	onDelete: () => Promise<void>;
}

export function TaskModalFooter(props: TaskModalFooterProps): ReactNode {
	return (
		<div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-2.5">
			<span className="flex items-center gap-2 text-caption text-ink-secondary">
				<kbd className="rounded-badge border border-line-strong px-1.5 font-mono text-xs">Esc</kbd>
				Close task
			</span>
			{props.canManage ? (
				<span className="flex flex-wrap items-center gap-3">
					<TaskCancelAction isCancelled={props.isCancelled} onToggleCancel={props.onToggleCancel} />
					<TaskDeleteAction onDelete={props.onDelete} />
				</span>
			) : (
				<span className="text-caption text-muted">
					Cancel and delete are available to Owners and Managers only
				</span>
			)}
		</div>
	);
}
