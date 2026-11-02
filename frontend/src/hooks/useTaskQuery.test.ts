import { describe, expect, test } from 'vitest';
import { buildTaskQueryString, getNextSort, TaskSort } from './useTaskQuery';

const BY_NUMBER: TaskSort = { field: 'number', direction: 'asc' };

describe('buildTaskQueryString', () => {
	test('always sends the sort', () => {
		expect(buildTaskQueryString('', BY_NUMBER, [])).toBe('sort=number&direction=asc');
	});

	test('trims and encodes the search', () => {
		expect(buildTaskQueryString('  pier & deck ', BY_NUMBER, [])).toContain('search=pier+%26+deck');
	});

	test('omits a blank search', () => {
		expect(buildTaskQueryString('   ', BY_NUMBER, [])).not.toContain('search');
	});

	test('joins several assignees', () => {
		expect(buildTaskQueryString('', BY_NUMBER, ['a', 'unassigned'])).toContain(
			'assignees=a%2Cunassigned',
		);
	});
});

describe('buildTaskQueryString for cancelled tasks', () => {
	test('leaves them out by default', () => {
		expect(buildTaskQueryString('', BY_NUMBER, [])).not.toContain('includeCancelled');
	});

	test('asks for them when showing', () => {
		expect(buildTaskQueryString('', BY_NUMBER, [], true)).toContain('includeCancelled=true');
	});
});

describe('getNextSort', () => {
	test('reverses the current column', () => {
		expect(getNextSort(BY_NUMBER, 'number')).toEqual({ field: 'number', direction: 'desc' });
	});

	test('a new column starts ascending', () => {
		expect(getNextSort({ field: 'number', direction: 'desc' }, 'title')).toEqual({
			field: 'title',
			direction: 'asc',
		});
	});
});
