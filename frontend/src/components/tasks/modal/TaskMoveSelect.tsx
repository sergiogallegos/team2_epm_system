import { ReactNode } from 'react';
import { TaskStatusDefinition } from '../../../types/models';
import { getStatusOptions } from '../../../types/taskStatuses';
import { Select } from '../../ui/Select';

interface TaskMoveSelectProps {
	statuses: TaskStatusDefinition[];
	statusId: string;
	onMove: (statusId: string) => void;
}

/** Moves a task without dragging, for touch and keyboard, and offers the same Undo as a drag. */
export function TaskMoveSelect({ statuses, statusId, onMove }: TaskMoveSelectProps): ReactNode {
	const options = getStatusOptions(statuses, statusId).filter((status) => status.id !== statusId);

	if (options.length === 0) return null;

	return (
		<Select
			aria-label="Move to"
			variant="inline"
			className="rounded-control border border-line bg-white py-1.75 pl-3 text-caption font-semibold"
			value=""
			onChange={(event) => onMove(event.target.value)}
		>
			<option value="" disabled>
				Move to…
			</option>
			{options.map((status) => (
				<option key={status.id} value={status.id}>
					{status.name}
				</option>
			))}
		</Select>
	);
}
