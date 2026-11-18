import { ReactNode, useState } from 'react';
import { TaskStatusEditor } from '../../hooks/useTaskStatusEditor';
import { TaskStatusDefinition } from '../../../../types/models';
import { getDeleteWarning } from '../../../tasks/taskStatuses';
import { ErrorMessage } from '../../../../components/common/ErrorMessage';
import { StatusDeleteConfirm } from './StatusDeleteConfirm';
import { StatusRowControls } from './StatusRowControls';
import { StatusRowFields } from './StatusRowFields';

interface TaskStatusRowProps {
	status: TaskStatusDefinition;
	statuses: TaskStatusDefinition[];
	canMoveUp: boolean;
	canMoveDown: boolean;
	editor: TaskStatusEditor;
}

export function TaskStatusRow(props: TaskStatusRowProps): ReactNode {
	const { status, statuses, editor } = props;
	const [isConfirming, setIsConfirming] = useState(false);
	const warning = getDeleteWarning(status, statuses);
	const rowError = editor.getRowError(status.id);

	return (
		<div className="border-t border-line-row px-4.5 py-2.5 first:border-t-0">
			<div className="grid grid-cols-status-row items-center gap-3 max-md:flex max-md:flex-wrap">
				<StatusRowFields
					{...{ status, editor }}
					canMoveUp={props.canMoveUp}
					canMoveDown={props.canMoveDown}
				/>
				<StatusRowControls
					{...{ status, editor }}
					onDelete={() => (warning ? setIsConfirming(true) : editor.onDelete(status.id))}
				/>
			</div>
			{isConfirming && warning && (
				<StatusDeleteConfirm
					message={warning}
					onCancel={() => setIsConfirming(false)}
					onConfirm={() => editor.onDelete(status.id)}
				/>
			)}
			{rowError && <ErrorMessage>{rowError}</ErrorMessage>}
		</div>
	);
}
