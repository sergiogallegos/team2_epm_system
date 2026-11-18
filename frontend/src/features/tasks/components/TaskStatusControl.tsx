import { ReactNode } from 'react';
import { STATUS_LABELS, TaskStatus, TaskStatusDefinition } from '../../../types/models';
import { getStatusOptions, getStatusTint } from '../taskStatuses';
import { cx } from '../../../utils/cx';
import { STATUS_CHIP, TaskStatusMenu } from './TaskStatusMenu';

interface TaskStatusControlProps {
	status: TaskStatus;
	statusId: string;
	statuses: TaskStatusDefinition[];
	canEdit: boolean;
	canCancel?: boolean;
	label: string;
	onChange: (statusId: string) => void;
	onManageStatuses?: () => void;
}

/**
 * A status menu for those who may change it, and a matching chip for everyone else. Choosing a
 * cancelled status cancels the task, and choosing another status on a cancelled task restores it.
 */
export function TaskStatusControl(props: TaskStatusControlProps): ReactNode {
	const { statusId, statuses } = props;
	const current = statuses.find((status) => status.id === statusId);

	if (!props.canEdit || !current)
		return (
			<span
				className={cx('w-fit justify-self-start py-1', STATUS_CHIP)}
				style={current ? getStatusTint(current.color) : undefined}
			>
				{current?.name ?? STATUS_LABELS[props.status]}
			</span>
		);

	return (
		<TaskStatusMenu
			options={getStatusOptions(statuses, statusId, props.canCancel)}
			current={current}
			label={props.label}
			onChange={props.onChange}
			onManageStatuses={props.onManageStatuses}
		/>
	);
}
