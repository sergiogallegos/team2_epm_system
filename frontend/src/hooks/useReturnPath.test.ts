import { describe, expect, test } from 'vitest';
import { AFTER_SIGN_IN, getReturnPath, isAfterSignIn } from './useReturnPath';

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

describe('the redirect after signing in', () => {
	test('is marked, so a project the new user cannot open can be skipped', () => {
		expect(isAfterSignIn(AFTER_SIGN_IN)).toBe(true);
	});

	test.each([null, undefined, { from: '/projects/1/list' }, 'isAfterSignIn'])(
		'is not confused with other navigation: %j',
		(state) => {
			expect(isAfterSignIn(state)).toBe(false);
		},
	);
});
