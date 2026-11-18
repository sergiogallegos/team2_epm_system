import { Task } from '../../types/models';

/** The Dashboard's "due soon" window, so both pages agree about what needs attention. */
const DUE_SOON_DAYS = 7;
const DAY_MS = 86_400_000;

export interface MyWorkFigures {
	open: number;
	inProgress: number;
	overdue: number;
	dueIn7Days: number;
	done: number;
}

export interface MyAttentionItem {
	task: Task;
	reason: 'OVERDUE' | 'DUE_SOON';
	daysUntilDue: number;
}

/** Whole calendar days from one ISO date to another; both parse as UTC midnight. */
export function daysBetween(from: string, to: string): number {
	return Math.round((Date.parse(to) - Date.parse(from)) / DAY_MS);
}

export const isOpenTask = (task: Task): boolean =>
	task.status === 'TODO' || task.status === 'IN_PROGRESS';

/** Open tasks first by due date, undated last, then by number. */
export function getOpenTasks(tasks: Task[]): Task[] {
	return tasks
		.filter(isOpenTask)
		.sort(
			(a, b) =>
				(a.dueDate ?? '9999').localeCompare(b.dueDate ?? '9999') || a.taskNumber - b.taskNumber,
		);
}

/** Your open tasks that are overdue or due within 7 days, most urgent first. */
export function getMyAttention(tasks: Task[], today: string): MyAttentionItem[] {
	return getOpenTasks(tasks).flatMap((task): MyAttentionItem[] => {
		if (!task.dueDate) return [];

		const daysUntilDue = daysBetween(today, task.dueDate);

		if (daysUntilDue < 0) return [{ task, reason: 'OVERDUE', daysUntilDue }];

		return daysUntilDue <= DUE_SOON_DAYS ? [{ task, reason: 'DUE_SOON', daysUntilDue }] : [];
	});
}

/** Cancelled tasks never reach this page, as in every personal list (decision 18). */
export function getMyWorkFigures(tasks: Task[], today: string): MyWorkFigures {
	const attention = getMyAttention(tasks, today);

	return {
		open: tasks.filter(isOpenTask).length,
		inProgress: tasks.filter((task) => task.status === 'IN_PROGRESS').length,
		overdue: attention.filter((item) => item.reason === 'OVERDUE').length,
		dueIn7Days: attention.filter((item) => item.reason === 'DUE_SOON').length,
		done: tasks.filter((task) => task.status === 'DONE').length,
	};
}

export function countOpenByProject(tasks: Task[]): Map<string, number> {
	const counts = new Map<string, number>();

	for (const task of tasks.filter(isOpenTask))
		counts.set(task.projectId, (counts.get(task.projectId) ?? 0) + 1);

	return counts;
}
