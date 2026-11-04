import { ReactNode } from 'react';
import { TaskAutosave } from '../../../hooks/useTaskAutosave';
import { Task } from '../../../types/models';
import { TaskDescription } from './TaskDescription';
import { TaskProgressField } from './TaskProgressField';
import { TaskSchedule } from './TaskSchedule';
import { TaskScheduleSummary } from './TaskScheduleSummary';

interface TaskModalBodyProps {
	task: Task;
	canEdit: boolean;
	autosave: TaskAutosave;
}

/** Description on the left; progress and schedule in the side panel. */
export function TaskModalBody({ task, canEdit, autosave }: TaskModalBodyProps): ReactNode {
	const { onSave, onShowError } = autosave;

	return (
		<div className="grid min-h-0 flex-1 grid-cols-task-modal border-t border-line max-md:flex max-md:flex-col max-md:overflow-auto">
			<TaskDescription
				description={task.description}
				canEdit={canEdit}
				onSave={(description) => onSave({ description })}
			/>
			<div className="flex flex-col gap-4.5 overflow-auto border-l border-line bg-panel px-5 py-5.5 max-md:border-l-0">
				<TaskProgressField
					progress={task.progress}
					canEdit={canEdit}
					onSave={(progress) => onSave({ progress })}
				/>
				{canEdit ? (
					<TaskSchedule task={task} onSave={onSave} onError={onShowError} />
				) : (
					<TaskScheduleSummary task={task} />
				)}
			</div>
		</div>
	);
}
