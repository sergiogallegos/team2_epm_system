import { ReactNode } from 'react';
import { TaskCancelAction } from './TaskCancelAction';
import { TaskDeleteAction } from './TaskDeleteAction';

interface TaskModalFooterProps {
	canManage: boolean;
	canEdit: boolean;
	isCancelled: boolean;
	isReadOnly: boolean;
	onToggleCancel: () => Promise<void>;
	onDelete: () => Promise<void>;
}

/** Cancelling is a status in the Status menu; a cancelled task can also go back with Restore. */
export function TaskModalFooter(props: TaskModalFooterProps): ReactNode {
	return (
		<div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-2.5">
			<span className="flex items-center gap-2 text-caption text-ink-secondary">
				<kbd className="rounded-badge border border-line-strong px-1.5 font-mono text-xs">Esc</kbd>
				Close task
			</span>
			<span className="flex flex-wrap items-center gap-3">
				{props.canEdit && props.isCancelled && (
					<TaskCancelAction onToggleCancel={props.onToggleCancel} />
				)}
				{props.canManage ? (
					<TaskDeleteAction onDelete={props.onDelete} />
				) : (
					<span className="text-caption text-muted">
						{props.isReadOnly
							? 'This project is completed and read-only'
							: 'Delete is available to Owners and Managers only'}
					</span>
				)}
			</span>
		</div>
	);
}
