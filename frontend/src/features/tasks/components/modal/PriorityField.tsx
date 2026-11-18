import { ReactNode } from 'react';
import { PRIORITY_LABELS, TaskPriority } from '../../../../types/models';
import { Icon } from '../../../../components/common/Icon';
import { Select } from '../../../../components/common/Select';
import { cx } from '../../../../utils/cx';

const PRIORITY_COLORS: Record<TaskPriority, string> = {
	HIGH: 'text-danger',
	MEDIUM: 'text-ink',
	LOW: 'text-success',
};

interface PriorityFieldProps {
	priority: TaskPriority;
	canEdit: boolean;
	onChange: (priority: TaskPriority) => void;
}

export function PriorityField({ priority, canEdit, onChange }: PriorityFieldProps): ReactNode {
	return (
		<label className="flex items-center gap-2">
			<span className="text-caption text-ink-secondary">Priority</span>
			{canEdit ? (
				<Select
					variant="inline"
					className={cx(
						'rounded-input border border-line-strong bg-card py-1.75 pl-3 font-medium',
						PRIORITY_COLORS[priority],
					)}
					value={priority}
					onChange={(event) => onChange(event.target.value as TaskPriority)}
				>
					<option className={cx('bg-card', PRIORITY_COLORS.HIGH)} value="HIGH">
						High
					</option>
					<option className={cx('bg-card', PRIORITY_COLORS.MEDIUM)} value="MEDIUM">
						Medium (normal)
					</option>
					<option className={cx('bg-card', PRIORITY_COLORS.LOW)} value="LOW">
						Low
					</option>
				</Select>
			) : (
				<span className={cx('flex items-center gap-2 font-semibold', PRIORITY_COLORS[priority])}>
					<Icon name="lock" size={13} />
					{PRIORITY_LABELS[priority]}
				</span>
			)}
		</label>
	);
}
