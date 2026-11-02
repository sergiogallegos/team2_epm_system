import { Task, TaskStatusDefinition } from './models';
import { countDaysUntil } from './workingDays';

const SOON_DAYS = 3;

export interface BoardColumn {
	status: TaskStatusDefinition;
	tasks: Task[];
}

export interface DueLabel {
	text: string;
	tone: 'overdue' | 'soon' | 'normal';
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

function pluralizeDays(days: number): string {
	return days === 1 ? '1 day' : `${days} days`;
}

/** Days left or overdue. A finished task or one without a due date has nothing to count. */
export function getDueLabel(task: Task, today: string): DueLabel | null {
	if (!task.dueDate || task.status === 'DONE' || task.status === 'CANCELLED') return null;

	const days = countDaysUntil(task.dueDate, today);

	if (days < 0) return { text: `${pluralizeDays(-days)} overdue`, tone: 'overdue' };

	if (days === 0) return { text: 'Due today', tone: 'soon' };

	return { text: `${pluralizeDays(days)} left`, tone: days <= SOON_DAYS ? 'soon' : 'normal' };
}

/** The toast after a move, naming progress only when the move changed it. */
export function getMoveMessage(task: Task, statusName: string, progress: number): string {
	const moved = `#${task.taskNumber} moved to ${statusName}`;

	return progress === task.progress ? moved : `${moved} · progress set to ${progress}%`;
}
