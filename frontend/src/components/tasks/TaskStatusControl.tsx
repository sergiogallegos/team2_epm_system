import { ReactNode } from 'react';
import { STATUS_LABELS, TaskStatus } from '../../types/models';
import { cx } from '../ui/cx';

const STATUS_TINTS: Record<TaskStatus, string> = {
	TODO: cx('border-status-todo/50 bg-status-todo/12'),
	IN_PROGRESS: cx('border-status-in-progress/50 bg-status-in-progress/12'),
	DONE: cx('border-status-done/50 bg-status-done/12'),
};

interface TaskStatusControlProps {
	status: TaskStatus;
	canEdit: boolean;
	label: string;
	onChange: (status: TaskStatus) => void;
}

/** A tinted picker for those who may change it, and a matching badge for everyone else. */
export function TaskStatusControl(props: TaskStatusControlProps): ReactNode {
	const { status } = props;
	const tint = cx(
		'w-fit justify-self-start rounded-badge border px-2.5 py-1 text-xs font-medium',
		STATUS_TINTS[status],
	);

	if (!props.canEdit) return <span className={tint}>{STATUS_LABELS[status]}</span>;

	return (
		<select
			aria-label={props.label}
			className={tint}
			value={status}
			onClick={(event) => event.stopPropagation()}
			onChange={(event) => props.onChange(event.target.value as TaskStatus)}
		>
			{Object.entries(STATUS_LABELS).map(([value, label]) => (
				<option key={value} value={value}>
					{label}
				</option>
			))}
		</select>
	);
}
