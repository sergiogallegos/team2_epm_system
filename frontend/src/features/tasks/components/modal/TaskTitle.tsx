import { ReactNode, useState } from 'react';
import { cx } from '../../../../utils/cx';

interface TaskTitleProps {
	taskNumber: number;
	title: string;
	statusColor: string | undefined;
	isCancelled: boolean;
	canEdit: boolean;
	onSave: (title: string) => void;
}

/** Saves on leaving the field. A blank title is refused and the last saved one comes back. */
export function TaskTitle(props: TaskTitleProps): ReactNode {
	const { title, isCancelled, onSave } = props;
	const [draft, setDraft] = useState(title);
	const titleLook = cx('text-task-title font-bold', isCancelled && 'text-muted line-through');

	function commit(): void {
		const trimmed = draft.trim();

		if (trimmed && trimmed !== title) onSave(trimmed);
		else setDraft(title);
	}

	return (
		<div className="flex items-center gap-3">
			<span
				className="size-2.5 flex-none rounded-full bg-status-todo"
				style={{ backgroundColor: props.statusColor }}
			/>
			<span className="text-task-number text-faint tabular-nums">{props.taskNumber}</span>
			{props.canEdit ? (
				<input
					aria-label="Task title"
					className={cx(
						'-ml-1.5 min-w-0 flex-1 rounded-control border border-transparent px-1.5 py-0.5 focus:border-primary',
						titleLook,
					)}
					maxLength={120}
					value={draft}
					onChange={(event) => setDraft(event.target.value)}
					onBlur={commit}
				/>
			) : (
				<h2 className={cx('min-w-0 flex-1', titleLook)}>{title}</h2>
			)}
		</div>
	);
}
