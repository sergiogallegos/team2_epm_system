import { describe, expect, test } from 'vitest';
import { Task, TaskStatus, TaskStatusDefinition } from './models';
import { getBoardColumns, getDueLabel, getMoveMessage } from './taskBoard';

const TASK: Task = {
	id: 't1',
	projectId: 'p1',
	taskNumber: 3,
	title: 'Inspect',
	description: '',
	assigneeId: null,
	priority: 'MEDIUM',
	startDate: null,
	dueDate: null,
	progress: 40,
	estimatedHours: null,
	status: 'IN_PROGRESS',
	statusId: 'doing',
	prevStatusId: null,
};
const status = (id: string, category: TaskStatus, isActive = true): TaskStatusDefinition => ({
	id,
	projectId: 'p1',
	name: id,
	category,
	color: '#0070C9',
	isActive,
	isDefault: false,
	position: 0,
	taskCount: 0,
});
const due = (dueDate: string, category: TaskStatus = 'IN_PROGRESS'): Task => ({
	...TASK,
	dueDate,
	status: category,
});
const TODAY = '2026-11-10';

describe('getBoardColumns', () => {
	const ids = (statuses: TaskStatusDefinition[], tasks: Task[]): string[] =>
		getBoardColumns(statuses, tasks).map((column) => column.status.id);

	test('leaves out cancelled statuses', () => {
		expect(ids([status('doing', 'IN_PROGRESS'), status('void', 'CANCELLED')], [])).toEqual([
			'doing',
		]);
	});

	test('a turned-off status keeps its column only while it holds tasks', () => {
		const off = status('doing', 'IN_PROGRESS', false);
		expect(ids([off], [])).toEqual([]);
		expect(ids([off], [TASK])).toEqual(['doing']);
	});

	test('a task cancelled just now leaves its column', () => {
		const [column] = getBoardColumns(
			[status('doing', 'IN_PROGRESS')],
			[{ ...TASK, status: 'CANCELLED' }],
		);
		expect(column.tasks).toEqual([]);
	});
});

describe('getDueLabel', () => {
	test.each([
		['2026-11-07', '3 days overdue', 'overdue'],
		['2026-11-09', '1 day overdue', 'overdue'],
		['2026-11-10', 'Due today', 'soon'],
		['2026-11-11', '1 day left', 'soon'],
		['2026-11-13', '3 days left', 'soon'],
		['2026-11-14', '4 days left', 'normal'],
	])('due %s reads %s', (dueDate, text, tone) => {
		expect(getDueLabel(due(dueDate), TODAY)).toEqual({ text, tone });
	});

	test('counts across a month and a daylight saving change', () => {
		expect(getDueLabel(due('2026-11-02'), '2026-10-30')?.text).toBe('3 days left');
	});

	test('has nothing to say without a date or once finished', () => {
		expect(getDueLabel(TASK, TODAY)).toBeNull();
		expect(getDueLabel(due('2026-11-01', 'DONE'), TODAY)).toBeNull();
		expect(getDueLabel(due('2026-11-01', 'CANCELLED'), TODAY)).toBeNull();
	});
});

describe('getMoveMessage', () => {
	test('names the new progress', () => {
		expect(getMoveMessage(TASK, 'Done', 100)).toBe('#3 moved to Done · progress set to 100%');
	});

	test('leaves progress out when it did not change', () => {
		expect(getMoveMessage(TASK, 'In Review', 40)).toBe('#3 moved to In Review');
	});
});
