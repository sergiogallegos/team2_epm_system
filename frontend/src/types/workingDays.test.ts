import { describe, expect, test } from 'vitest';
import { addWorkingDays, countWorkingDays, getLocalToday } from './workingDays';

describe('countWorkingDays', () => {
	test.each([
		['2026-10-26', '2026-11-13', 15],
		['2026-11-09', '2026-11-18', 8],
		['2026-10-19', '2026-10-28', 8],
		['2026-11-16', '2026-11-20', 5],
		['2026-10-20', '2026-10-27', 6],
	])('counts %s to %s as %i, matching the acceptance fixture', (start, due, expected) => {
		expect(countWorkingDays(start, due)).toBe(expected);
	});

	test('counts one day when start and due match', () => {
		expect(countWorkingDays('2026-11-02', '2026-11-02')).toBe(1);
	});

	test('counts a weekend as zero', () => {
		expect(countWorkingDays('2026-11-07', '2026-11-08')).toBe(0);
	});

	test.each([
		[null, '2026-11-02'],
		['2026-11-02', null],
		['2026-11-03', '2026-11-02'],
	])('is null for %s to %s', (start, due) => {
		expect(countWorkingDays(start, due)).toBeNull();
	});
});

describe('addWorkingDays', () => {
	test('one day ends on the start date', () => {
		expect(addWorkingDays('2026-11-02', 1)).toBe('2026-11-02');
	});

	test('skips a weekend', () => {
		expect(addWorkingDays('2026-11-06', 2)).toBe('2026-11-09');
	});

	test('a weekend start counts from Monday', () => {
		expect(addWorkingDays('2026-11-07', 1)).toBe('2026-11-09');
	});

	test('reverses countWorkingDays', () => {
		expect(countWorkingDays('2026-10-26', addWorkingDays('2026-10-26', 15))).toBe(15);
	});
});

describe('getLocalToday', () => {
	test('uses the local calendar date', () => {
		expect(getLocalToday(new Date(2026, 0, 5, 23, 30))).toBe('2026-01-05');
	});
});
