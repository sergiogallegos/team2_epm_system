import { describe, expect, test } from 'vitest';
import { Task, TaskStatus } from '../../types/models';
import {
	countOpenByProject,
	daysBetween,
	getMyAttention,
	getMyWorkFigures,
	getOpenTasks,
} from './myWork';

const TODAY = '2026-11-10';

function task(
	taskNumber: number,
	status: TaskStatus,
	dueDate: string | null,
	projectId = 'p1',
): Task {
	return {
		id: `t${taskNumber}`,
		projectId,
		taskNumber,
		title: `Task ${taskNumber}`,
		description: '',
		assigneeId: 'me',
		priority: 'MEDIUM',
		startDate: null,
		dueDate,
		progress: 0,
		estimatedHours: null,
		status,
		statusId: 's',
		prevStatusId: null,
	};
}

const TASKS = [
	task(1, 'IN_PROGRESS', '2026-11-08'),
	task(2, 'TODO', '2026-11-10'),
	task(3, 'TODO', '2026-11-17'),
	task(4, 'TODO', '2026-11-18', 'p2'),
	task(5, 'IN_PROGRESS', null, 'p2'),
	task(6, 'DONE', '2026-11-01'),
];

describe('My work', () => {
	test('counts days between calendar dates', () => {
		expect(daysBetween(TODAY, '2026-11-08')).toBe(-2);
		expect(daysBetween(TODAY, '2026-12-10')).toBe(30);
	});

	test('a done task is never overdue', () => {
		expect(getMyWorkFigures(TASKS, TODAY)).toEqual({
			open: 5,
			inProgress: 2,
			overdue: 1,
			dueIn7Days: 2,
			done: 1,
		});
	});

	test('needs attention lists overdue, then due within 7 days, most urgent first', () => {
		expect(
			getMyAttention(TASKS, TODAY).map(({ task: item, reason }) => [item.taskNumber, reason]),
		).toEqual([
			[1, 'OVERDUE'],
			[2, 'DUE_SOON'],
			[3, 'DUE_SOON'],
		]);
	});

	test('open tasks are sorted by due date with undated ones last', () => {
		expect(getOpenTasks(TASKS).map((item) => item.taskNumber)).toEqual([1, 2, 3, 4, 5]);
	});

	test('counts open tasks per project', () => {
		expect(Object.fromEntries(countOpenByProject(TASKS))).toEqual({ p1: 3, p2: 2 });
	});
});
