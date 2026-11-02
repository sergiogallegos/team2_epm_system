import { ReactNode, useState } from 'react';
import { TaskStatus } from '../../../types/models';
import { cx } from '../../ui/cx';

const STATUS_DOTS: Record<TaskStatus, string> = {
	TODO: 'bg-status-todo',
	IN_PROGRESS: 'bg-status-in-progress',
	DONE: 'bg-status-done',
};

interface TaskTitleProps {
	taskNumber: number;
	title: string;
	status: TaskStatus;
	canEdit: boolean;
	onSave: (title: string) => void;
}

/** Saves on leaving the field. A blank title is refused and the last saved one comes back. */
export function TaskTitle({
	taskNumber,
	title,
	status,
	canEdit,
	onSave,
}: TaskTitleProps): ReactNode {
	const [draft, setDraft] = useState(title);

	function commit(): void {
		const trimmed = draft.trim();

		if (trimmed && trimmed !== title) onSave(trimmed);
		else setDraft(title);
	}

	return (
		<div className="flex items-center gap-3">
			<span className={cx('size-2.5 flex-none rounded-full', STATUS_DOTS[status])} />
			<span className="text-task-number text-faint tabular-nums">{taskNumber}</span>
			{canEdit ? (
				<input
					aria-label="Task title"
					className="-ml-1.5 min-w-0 flex-1 rounded-control border border-transparent px-1.5 py-0.5 text-task-title font-bold focus:border-primary"
					maxLength={120}
					value={draft}
					onChange={(event) => setDraft(event.target.value)}
					onBlur={commit}
				/>
			) : (
				<h2 className="min-w-0 flex-1 text-task-title font-bold">{title}</h2>
			)}
		</div>
	);
}
