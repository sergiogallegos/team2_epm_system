import { ReactNode } from 'react';
import { TaskStatusEditor } from '../../hooks/useTaskStatusEditor';
import { TaskStatusDefinition } from '../../types/models';
import { StatusCategorySelect } from './StatusCategorySelect';
import { StatusColorInput } from './StatusColorInput';
import { StatusNameInput } from './StatusNameInput';
import { StatusOrderButtons } from './StatusOrderButtons';
import { StatusRowControls } from './StatusRowControls';

interface TaskStatusRowProps {
	status: TaskStatusDefinition;
	statuses: TaskStatusDefinition[];
	canMoveUp: boolean;
	canMoveDown: boolean;
	editor: TaskStatusEditor;
}

export function TaskStatusRow(props: TaskStatusRowProps): ReactNode {
	const { status, statuses, editor } = props;

	return (
		<div className="grid grid-cols-status-row items-center gap-3 border-t border-line-row px-4.5 py-2.5 first:border-t-0 max-md:flex max-md:flex-wrap">
			<StatusOrderButtons
				statusName={status.name}
				canMoveUp={props.canMoveUp}
				canMoveDown={props.canMoveDown}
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
			<StatusRowControls {...{ status, statuses, editor }} />
		</div>
	);
}
