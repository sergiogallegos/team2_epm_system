import { Task, TaskStatusDefinition } from '../../types/models';

export interface BoardColumn {
	status: TaskStatusDefinition;
	tasks: Task[];
}

/** One column per non-cancelled status; a turned-off status stays only while it holds tasks. */
export function getBoardColumns(statuses: TaskStatusDefinition[], tasks: Task[]): BoardColumn[] {
	return statuses
		.filter((status) => status.category !== 'CANCELLED')
		.map((status) => ({
			status,
			tasks: tasks.filter((task) => task.statusId === status.id && task.status !== 'CANCELLED'),
		}))
		.filter((column) => column.status.isActive || column.tasks.length > 0);
}

/** The toast after a move, naming progress only when the move changed it. */
export function getMoveMessage(task: Task, statusName: string, progress: number): string {
	const moved = `#${task.taskNumber} moved to ${statusName}`;

	return progress === task.progress ? moved : `${moved} · progress set to ${progress}%`;
}
