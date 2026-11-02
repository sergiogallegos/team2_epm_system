import { TaskStatus } from '../common/types';
import { UpdateTaskDto } from './task.dto';
import {
	getStatusChanges,
	isDateOrderValid,
	nextProgress,
	parseTaskNumberSearch,
	requiresProjectManagement,
} from './task.rules';

const { TODO, IN_PROGRESS, DONE, CANCELLED } = TaskStatus;

describe('contract 49 automatic progress', () => {
	test.each([
		{ name: 'To Do resets', progress: 60, from: IN_PROGRESS, to: TODO, expected: 0 },
		{ name: 'Done completes', progress: 40, from: IN_PROGRESS, to: DONE, expected: 100 },
		{
			name: 'In Progress raises a low value',
			progress: 10,
			from: TODO,
			to: IN_PROGRESS,
			expected: 25,
		},
		{
			name: 'In Progress starts at the minimum',
			progress: 0,
			from: TODO,
			to: IN_PROGRESS,
			expected: 25,
		},
		{
			name: 'In Progress keeps a higher value',
			progress: 60,
			from: TODO,
			to: IN_PROGRESS,
			expected: 60,
		},
		{ name: 'In Progress keeps 99', progress: 99, from: TODO, to: IN_PROGRESS, expected: 99 },
		{ name: 'rework from Done is 75', progress: 100, from: DONE, to: IN_PROGRESS, expected: 75 },
		{
			name: 'rework ignores a lower value',
			progress: 40,
			from: DONE,
			to: IN_PROGRESS,
			expected: 75,
		},
		{
			name: '100% outside Done is also rework',
			progress: 100,
			from: TODO,
			to: IN_PROGRESS,
			expected: 75,
		},
		{
			name: 'Cancelling keeps progress',
			progress: 60,
			from: IN_PROGRESS,
			to: CANCELLED,
			expected: 60,
		},
		{
			name: 'Restoring to In Progress keeps a higher value',
			progress: 60,
			from: CANCELLED,
			to: IN_PROGRESS,
			expected: 60,
		},
		{
			name: 'Restoring to Done completes',
			progress: 100,
			from: CANCELLED,
			to: DONE,
			expected: 100,
		},
	])('$name', ({ progress, from, to, expected }) => {
		expect(nextProgress(progress, from, to)).toBe(expected);
	});
});

describe('getStatusChanges', () => {
	const task = { status: IN_PROGRESS, statusId: 'doing', progress: 60, prevStatusId: null };

	test('moving within a category keeps progress', () => {
		expect(getStatusChanges(task, { id: 'review', category: IN_PROGRESS })).toEqual({
			status: IN_PROGRESS,
			statusId: 'review',
			prevStatusId: null,
		});
	});

	test('changing category updates progress', () => {
		expect(getStatusChanges(task, { id: 'done', category: DONE }).progress).toBe(100);
	});

	test('cancelling remembers the status to restore', () => {
		expect(getStatusChanges(task, { id: 'cancelled', category: CANCELLED })).toMatchObject({
			prevStatusId: 'doing',
			progress: 60,
		});
	});

	test('moving between cancelled statuses keeps the remembered status', () => {
		const cancelled = { status: CANCELLED, statusId: 'void', progress: 60, prevStatusId: 'doing' };
		expect(
			getStatusChanges(cancelled, { id: 'dropped', category: CANCELLED }).prevStatusId,
		).toBeUndefined();
	});

	test('leaving Cancelled clears the remembered status', () => {
		const cancelled = { status: CANCELLED, statusId: 'void', progress: 60, prevStatusId: 'doing' };
		expect(
			getStatusChanges(cancelled, { id: 'doing', category: IN_PROGRESS }).prevStatusId,
		).toBeNull();
	});
});

describe('parseTaskNumberSearch', () => {
	test.each([
		['12', 12],
		['#12', 12],
		[' #7 ', 7],
	])('reads %s as a number', (search, expected) => {
		expect(parseTaskNumberSearch(search)).toBe(expected);
	});

	test.each(['pier 12', '12a', '#', '', '#-1', '1234567890'])('ignores %s', (search) => {
		expect(parseTaskNumberSearch(search)).toBeNull();
	});
});

describe('decision 22 fields a Member may edit', () => {
	test.each<[string, UpdateTaskDto]>([
		['status', { status: DONE }],
		['status ID', { statusId: 'review' }],
		['progress', { progress: 50 }],
		['status and progress', { status: DONE, progress: 100 }],
	])('%s does not need management', (_case, dto) => {
		expect(requiresProjectManagement(dto)).toBe(false);
	});

	test.each<[string, UpdateTaskDto]>([
		['title', { title: 'New' }],
		['description', { description: '' }],
		['cleared assignee', { assigneeId: null }],
		['status with due date', { status: DONE, dueDate: '2026-12-01' }],
	])('%s needs management', (_case, dto) => {
		expect(requiresProjectManagement(dto)).toBe(true);
	});

	test('fields present but undefined do not count', () => {
		expect(requiresProjectManagement({ title: undefined, status: DONE })).toBe(false);
	});
});

describe('date order', () => {
	test.each([
		['2026-11-01', '2026-11-02', true],
		['2026-11-01', '2026-11-01', true],
		['2026-11-02', '2026-11-01', false],
		[null, '2026-11-01', true],
		['2026-11-01', null, true],
		[null, null, true],
	])('start %s and due %s is %s', (start, due, expected) => {
		expect(isDateOrderValid(start, due)).toBe(expected);
	});
});
