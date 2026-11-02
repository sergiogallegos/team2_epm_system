import { ReactNode } from 'react';
import { STATUS_LABELS, TaskStatus, TaskStatusDefinition } from '../../types/models';
import { getStatusOptions, getStatusTint } from '../../types/taskStatuses';
import { cx } from '../ui/cx';
import { Select } from '../ui/Select';

interface TaskStatusControlProps {
	status: TaskStatus;
	statusId: string;
	statuses: TaskStatusDefinition[];
	canEdit: boolean;
	label: string;
	onChange: (statusId: string) => void;
}

/** A tinted picker for those who may change it, and a matching badge for everyone else. */
export function TaskStatusControl(props: TaskStatusControlProps): ReactNode {
	const { statusId, statuses } = props;
	const current = statuses.find((status) => status.id === statusId);
	const tint = current ? getStatusTint(current.color) : undefined;
	const look = 'rounded-badge border border-line text-xs font-medium';

	if (!props.canEdit || !current)
		return (
			<span className={cx('w-fit justify-self-start px-2.5 py-1', look)} style={tint}>
				{current?.name ?? STATUS_LABELS[props.status]}
			</span>
		);

	return (
		<Select
			variant="inline"
			aria-label={props.label}
			className={cx('py-1 pl-2.5', look)}
			style={tint}
			value={statusId}
			onClick={(event) => event.stopPropagation()}
			onChange={(event) => props.onChange(event.target.value)}
		>
			{getStatusOptions(statuses, statusId).map((status) => (
				<option key={status.id} value={status.id}>
					{status.name}
				</option>
			))}
		</Select>
	);
}
