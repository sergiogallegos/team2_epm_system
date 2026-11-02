import { TaskStatus } from '../common/types';
import { UpdateTaskDto } from './task.dto';
import { isDateOrderValid, nextProgress, requiresProjectManagement } from './task.rules';

const { TODO, IN_PROGRESS, DONE } = TaskStatus;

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
	])('$name', ({ progress, from, to, expected }) => {
		expect(nextProgress(progress, from, to)).toBe(expected);
	});
});

describe('decision 22 fields a Member may edit', () => {
	test.each<[string, UpdateTaskDto]>([
		['status', { status: DONE }],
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
