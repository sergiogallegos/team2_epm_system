import { describe, expect, test } from 'vitest';
import { TaskStatus, TaskStatusDefinition } from '../../types/models';
import { getDeleteWarning, getStatusOptions, getStatusTint } from './taskStatuses';

const status = (
	id: string,
	category: TaskStatus,
	extra: Partial<TaskStatusDefinition> = {},
): TaskStatusDefinition => ({
	id,
	projectId: 'p1',
	name: id,
	category,
	color: '#0070C9',
	isActive: true,
	isDefault: false,
	position: 0,
	taskCount: 0,
	...extra,
});

const TODO = status('todo', 'TODO', { isDefault: true });
const DOING = status('doing', 'IN_PROGRESS');
const OFF = status('off', 'IN_PROGRESS', { isActive: false });
const DONE = status('done', 'DONE');
const VOID = status('void', 'CANCELLED');
const ALL = [TODO, DOING, OFF, DONE, VOID];

describe('getStatusOptions', () => {
	test('offers active statuses without cancelled ones', () => {
		expect(getStatusOptions(ALL, 'todo').map((item) => item.id)).toEqual(['todo', 'doing', 'done']);
	});

	test('keeps a turned-off current status', () => {
		expect(getStatusOptions(ALL, 'off').map((item) => item.id)).toContain('off');
	});

	test('offers active cancelled statuses last to those who may cancel', () => {
		const options = getStatusOptions([VOID, ...ALL.slice(0, -1)], 'todo', true);
		expect(options.map((item) => item.id)).toEqual(['todo', 'doing', 'done', 'void']);
	});

	test('keeps a cancelled current status', () => {
		expect(getStatusOptions(ALL, 'void').map((item) => item.id)).toContain('void');
	});
});

describe('getDeleteWarning', () => {
	const REVIEW = status('review', 'IN_PROGRESS', { name: 'In Review', taskCount: 3 });
	const withReview = [DOING, REVIEW];

	test('names how many tasks move and where', () => {
		expect(getDeleteWarning(REVIEW, withReview)).toBe('3 tasks will move to doing.');
	});

	test('uses the singular for one task', () => {
		expect(getDeleteWarning({ ...REVIEW, taskCount: 1 }, withReview)).toBe(
			'1 task will move to doing.',
		);
	});

	test('prefers an active status over an earlier turned-off one', () => {
		const statuses = [OFF, DOING, REVIEW];
		expect(getDeleteWarning(REVIEW, statuses)).toBe('3 tasks will move to doing.');
	});

	test('an empty status deletes without asking', () => {
		expect(getDeleteWarning({ ...REVIEW, taskCount: 0 }, withReview)).toBeNull();
	});

	test.each([
		['the default', { ...REVIEW, isDefault: true }, withReview],
		['the last in a category', REVIEW, [REVIEW]],
		['the last active one', REVIEW, [REVIEW, OFF]],
	])('does not ask about %s, which the server refuses', (_case, target, statuses) => {
		expect(getDeleteWarning(target, statuses)).toBeNull();
	});
});

describe('getStatusTint', () => {
	test('uses 12% and 50% alpha of the color', () => {
		expect(getStatusTint('#0070C9')).toEqual({
			backgroundColor: '#0070C91F',
			borderColor: '#0070C980',
		});
	});
});
