import { ReactNode } from 'react';
import { SignUpFormState } from '../../hooks/useSignUpForm';
import { AuthTextField } from './AuthTextField';
import { PasswordField } from './PasswordField';

interface SignUpFieldsProps {
	form: SignUpFormState;
	isEmailFixed?: boolean;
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
			<AuthTextField
				label="Full name"
				type="text"
				autoComplete="name"
				maxLength={120}
				value={values.fullName}
				onChange={(value) => onChange('fullName', value)}
			/>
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
