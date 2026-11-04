import { ReactNode } from 'react';
import { TaskStatusEditor } from '../../hooks/useTaskStatusEditor';
import { TaskStatusDefinition } from '../../types/models';
import { Icon } from '../layout/Icon';
import { IconButton } from '../ui/IconButton';
import { Toggle } from '../ui/Toggle';
import { StatusDefaultRadio } from './StatusDefaultRadio';

interface StatusRowControlsProps {
	status: TaskStatusDefinition;
	editor: TaskStatusEditor;
	onDelete: () => void;
}

/** Default, active, and delete. These stay clickable so a refusal can explain itself. */
export function StatusRowControls({ status, editor, onDelete }: StatusRowControlsProps): ReactNode {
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
				onChange={(isActive) => editor.onUpdate(status.id, { isActive })}
			/>
			<IconButton aria-label={`Delete ${status.name}`} title="Delete status" onClick={onDelete}>
				<Icon name="trash" size={16} />
			</IconButton>
		</>
	);
}
