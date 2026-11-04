import { ReactNode } from 'react';
import { SignUpFormState } from '../../hooks/useSignUpForm';
import { AuthTextField } from './AuthTextField';
import { PasswordField } from './PasswordField';

interface SignUpFieldsProps {
	form: SignUpFormState;
	isEmailFixed?: boolean;
}

/** Decision 44: a first and a last name, both required. */
function NameFields({ form }: { form: SignUpFormState }): ReactNode {
	const { values, onChange } = form;

	return (
		<>
			<AuthTextField
				label="First name"
				type="text"
				autoComplete="given-name"
				maxLength={60}
				value={values.firstName}
				onChange={(value) => onChange('firstName', value)}
			/>
			<AuthTextField
				label="Last name"
				type="text"
				autoComplete="family-name"
				maxLength={60}
				value={values.lastName}
				onChange={(value) => onChange('lastName', value)}
			/>
		</>
	);
}

export function SignUpFields({ form, isEmailFixed = false }: SignUpFieldsProps): ReactNode {
	const { values, error, onChange } = form;

	return (
		<>
			<AuthTextField
				label="Email"
				type="email"
				autoComplete="email"
				maxLength={254}
				value={values.email}
				readOnly={isEmailFixed}
				onChange={(value) => onChange('email', value)}
			/>
			<NameFields form={form} />
			<PasswordField
				label="Password"
				autoComplete="new-password"
				value={values.password}
				onChange={(value) => onChange('password', value)}
			/>
			<PasswordField
				label="Confirm password"
				autoComplete="new-password"
				value={values.confirmation}
				onChange={(value) => onChange('confirmation', value)}
			/>
			{error && <p className="text-caption text-danger">{error}</p>}
		</>
	);
}
