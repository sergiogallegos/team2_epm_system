import { describe, expect, test } from 'vitest';
import { TaskStatus, TaskStatusDefinition } from './models';
import { canDeleteStatus, getStatusOptions, getStatusTint } from './taskStatuses';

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

	test('keeps a cancelled current status', () => {
		expect(getStatusOptions(ALL, 'void').map((item) => item.id)).toContain('void');
	});
});

describe('canDeleteStatus', () => {
	test('refuses the default', () => {
		expect(canDeleteStatus(TODO, [...ALL, status('todo2', 'TODO')])).toBe(false);
	});

	test('refuses the last in a category', () => {
		expect(canDeleteStatus(DONE, ALL)).toBe(false);
	});

	test('allows another status', () => {
		expect(canDeleteStatus(DOING, ALL)).toBe(true);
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
