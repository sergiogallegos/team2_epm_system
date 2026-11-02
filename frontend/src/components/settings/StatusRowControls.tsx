import { ReactNode } from 'react';
import { TaskStatusEditor } from '../../hooks/useTaskStatusEditor';
import { TaskStatusDefinition } from '../../types/models';
import { canDeleteStatus } from '../../types/taskStatuses';
import { Icon } from '../layout/Icon';
import { IconButton } from '../ui/IconButton';
import { Toggle } from '../ui/Toggle';
import { StatusDefaultRadio } from './StatusDefaultRadio';

interface StatusRowControlsProps {
	status: TaskStatusDefinition;
	statuses: TaskStatusDefinition[];
	editor: TaskStatusEditor;
}

/** Default, active, and delete. The server enforces the same limits these controls show. */
export function StatusRowControls({ status, statuses, editor }: StatusRowControlsProps): ReactNode {
	const canDelete = canDeleteStatus(status, statuses);

	return (
		<>
			<StatusDefaultRadio
				statusName={status.name}
				isDefault={status.isDefault}
				isDisabled={status.category === 'CANCELLED'}
				onSelect={() => editor.onUpdate(status.id, { isDefault: true })}
			/>
			<Toggle
				label={`${status.name} active`}
				isOn={status.isActive}
				isDisabled={status.isDefault}
				onChange={(isActive) => editor.onUpdate(status.id, { isActive })}
			/>
			<IconButton
				aria-label={`Delete ${status.name}`}
				title={canDelete ? 'Delete status' : "This status can't be deleted"}
				disabled={!canDelete}
				className="disabled:text-control-border"
				onClick={() => editor.onDelete(status.id)}
			>
				<Icon name="trash" size={16} />
			</IconButton>
		</>
	);
}
