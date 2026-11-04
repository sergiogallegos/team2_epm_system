import { useState } from 'react';

const MIN_PASSWORD_LENGTH = 8;

export interface SignUpFormValues {
	email: string;
	firstName: string;
	lastName: string;
	password: string;
	confirmation: string;
}

export interface SignUpFormState {
	values: SignUpFormValues;
	error: string;
	isValid: boolean;
	onChange: (field: keyof SignUpFormValues, value: string) => void;
}

const EMPTY_VALUES: SignUpFormValues = {
	email: '',
	firstName: '',
	lastName: '',
	password: '',
	confirmation: '',
};

export function isValidEmail(email: string): boolean {
	return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim());
}

/** The first problem with what has been typed so far; untouched fields show no error yet. */
export function getSignUpError(values: SignUpFormValues): string {
	if (values.email && !isValidEmail(values.email))
		return 'Enter a valid email address, like name@example.com.';

	if (values.password && values.password.length < MIN_PASSWORD_LENGTH)
		return 'Password needs at least 8 characters.';

	if (values.confirmation && values.confirmation !== values.password)
		return "Passwords don't match.";

	return '';
}

export function isSignUpComplete(values: SignUpFormValues): boolean {
	return (
		getSignUpError(values) === '' &&
		values.email.trim() !== '' &&
		values.firstName.trim() !== '' &&
		values.lastName.trim() !== '' &&
		values.password !== '' &&
		values.confirmation !== ''
	);
}

/** An invitation fixes the email, so it starts filled in. */
export function useSignUpForm(email = ''): SignUpFormState {
	const [values, setValues] = useState({ ...EMPTY_VALUES, email });

	return {
		values,
		error: getSignUpError(values),
		isValid: isSignUpComplete(values),
		onChange: (field, value) => setValues({ ...values, [field]: value }),
	};
}
