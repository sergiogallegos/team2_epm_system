import { describe, expect, test } from 'vitest';
import { Task, TaskStatus, TaskStatusDefinition } from '../../types/models';
import { getBoardColumns, getMoveMessage } from './taskBoard';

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

describe('getMoveMessage', () => {
	test('names the new progress', () => {
		expect(getMoveMessage(TASK, 'Done', 100)).toBe('#3 moved to Done · progress set to 100%');
	});

	test('leaves progress out when it did not change', () => {
		expect(getMoveMessage(TASK, 'In Review', 40)).toBe('#3 moved to In Review');
	});
});
