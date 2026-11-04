import { describe, expect, test } from 'vitest';
import { getSignUpError, isSignUpComplete, SignUpFormValues } from './useSignUpForm';

const VALID: SignUpFormValues = {
	email: 'paula@example.com',
	firstName: 'Paula',
	lastName: 'Witherspoon',
	password: 'long-enough',
	confirmation: 'long-enough',
};

describe('sign-up validation', () => {
	test('accepts complete, matching values', () => {
		expect(isSignUpComplete(VALID)).toBe(true);
	});

	test('shows no error before anything is typed', () => {
		expect(
			getSignUpError({ email: '', firstName: '', lastName: '', password: '', confirmation: '' }),
		).toBe('');
	});

	test('rejects an invalid email', () => {
		expect(getSignUpError({ ...VALID, email: 'paula' })).toBe(
			'Enter a valid email address, like name@example.com.',
		);
	});

	test('rejects a short password', () => {
		expect(getSignUpError({ ...VALID, password: 'short' })).toBe(
			'Password needs at least 8 characters.',
		);
	});

	test('rejects a mismatched confirmation', () => {
		expect(getSignUpError({ ...VALID, confirmation: 'different' })).toBe("Passwords don't match.");
	});

	test('requires a non-blank full name', () => {
		expect(isSignUpComplete({ ...VALID, firstName: '   ' })).toBe(false);
		expect(isSignUpComplete({ ...VALID, lastName: '' })).toBe(false);
	});
});
