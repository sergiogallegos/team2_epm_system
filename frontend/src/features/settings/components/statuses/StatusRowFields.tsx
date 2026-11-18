import { ReactNode } from 'react';
import { TaskStatusEditor } from '../../hooks/useTaskStatusEditor';
import { TaskStatusDefinition } from '../../../../types/models';
import { StatusCategorySelect } from './StatusCategorySelect';
import { StatusColorInput } from './StatusColorInput';
import { StatusNameInput } from './StatusNameInput';
import { StatusOrderButtons } from './StatusOrderButtons';

interface StatusRowFieldsProps {
	status: TaskStatusDefinition;
	canMoveUp: boolean;
	canMoveDown: boolean;
	editor: TaskStatusEditor;
}

export function StatusRowFields({
	status,
	canMoveUp,
	canMoveDown,
	editor,
}: StatusRowFieldsProps): ReactNode {
	return (
		<>
			<StatusOrderButtons
				statusName={status.name}
				{...{ canMoveUp, canMoveDown }}
				onMove={(direction) => editor.onMove(status.id, direction)}
			/>
			<StatusColorInput
				statusName={status.name}
				color={status.color}
				onChange={(color) => editor.onUpdate(status.id, { color })}
			/>
			<StatusNameInput
				name={status.name}
				isActive={status.isActive}
				onSave={(name) => editor.onUpdate(status.id, { name })}
			/>
			<StatusCategorySelect
				statusName={status.name}
				category={status.category}
				onChange={(category) => editor.onUpdate(status.id, { category })}
			/>
		</>
	);
}
