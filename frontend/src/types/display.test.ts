import { describe, expect, test } from 'vitest';
import {
	formatDateWithYear,
	formatShortDate,
	getInitials,
	getProjectColorClass,
	getProjectKey,
} from './display';

describe('display helpers', () => {
	test('uses the first letters of the first two words as initials', () => {
		expect(getInitials('  juan  carlos reynosa ')).toBe('JC');
	});

	test('uses one initial for a single-word name', () => {
		expect(getInitials('Administrator')).toBe('A');
	});

	test('skips punctuation in a project key', () => {
		expect(getProjectKey('# Bridge inspection')).toBe('BR');
	});

	test('gives a project the same color class every time', () => {
		expect(getProjectColorClass('project-id')).toBe(getProjectColorClass('project-id'));
	});

	test('formats a calendar date without shifting its day', () => {
		expect(formatDateWithYear('2026-11-01')).toBe('Nov 1, 2026');
	});
});

describe('formatShortDate', () => {
	test('drops the year and leading zero', () => {
		expect(formatShortDate('2026-11-03')).toBe('Nov 3');
	});

	test('shows a dash without a date', () => {
		expect(formatShortDate(null)).toBe('—');
	});
});
