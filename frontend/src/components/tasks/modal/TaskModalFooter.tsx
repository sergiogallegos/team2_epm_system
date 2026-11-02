import { ReactNode } from 'react';
import { TaskStatusDefinition } from '../../../types/models';
import { TaskCancelAction } from './TaskCancelAction';
import { TaskDeleteAction } from './TaskDeleteAction';
import { TaskMoveSelect } from './TaskMoveSelect';

interface TaskModalFooterProps {
	canManage: boolean;
	canMove: boolean;
	isCancelled: boolean;
	isReadOnly: boolean;
	statusId: string;
	statuses: TaskStatusDefinition[];
	onMove: (statusId: string) => void;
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
			<span className="flex flex-wrap items-center gap-3">
				{props.canMove && (
					<TaskMoveSelect
						statuses={props.statuses}
						statusId={props.statusId}
						onMove={props.onMove}
					/>
				)}
				{props.canManage ? (
					<>
						<TaskCancelAction
							isCancelled={props.isCancelled}
							onToggleCancel={props.onToggleCancel}
						/>
						<TaskDeleteAction onDelete={props.onDelete} />
					</>
				) : (
					<span className="text-caption text-muted">
						{props.isReadOnly
							? 'This project is completed and read-only'
							: 'Cancel and delete are available to Owners and Managers only'}
					</span>
				)}
			</span>
		</div>
	);
}
