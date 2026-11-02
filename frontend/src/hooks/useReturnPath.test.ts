import { describe, expect, test } from 'vitest';
import { getReturnPath } from './useReturnPath';

describe('return path after sign-in', () => {
	test('returns to the recorded path', () => {
		expect(getReturnPath({ from: '/projects/1/board' })).toBe('/projects/1/board');
	});

	test('defaults to My work without a recorded path', () => {
		expect(getReturnPath(null)).toBe('/');
	});

	test.each(['https://example.com', '//example.com', 42])('ignores the unsafe value %s', (from) => {
		expect(getReturnPath({ from })).toBe('/');
	});
});
