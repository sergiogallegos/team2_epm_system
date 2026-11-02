import { ReactNode } from 'react';
import { TaskDeleteAction } from './TaskDeleteAction';

interface TaskModalFooterProps {
	canManage: boolean;
	onDelete: () => Promise<void>;
}

export function TaskModalFooter({ canManage, onDelete }: TaskModalFooterProps): ReactNode {
	return (
		<div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-2.5">
			<span className="flex items-center gap-2 text-caption text-ink-secondary">
				<kbd className="rounded-badge border border-line-strong px-1.5 font-mono text-xs">Esc</kbd>
				Close task
			</span>
			{canManage ? (
				<TaskDeleteAction onDelete={onDelete} />
			) : (
				<span className="text-caption text-muted">
					Cancel and delete are available to Owners and Managers only
				</span>
			)}
		</div>
	);
}
