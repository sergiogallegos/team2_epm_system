import { ReactNode } from 'react';
import { AuthField } from './AuthField';
import { AuthInput } from './AuthInput';

interface AuthTextFieldProps {
	label: string;
	type: 'email' | 'text';
	autoComplete: string;
	maxLength: number;
	value: string;
	onChange: (value: string) => void;
	placeholder?: string;
	readOnly?: boolean;
}

export function AuthTextField({ label, onChange, ...inputProps }: AuthTextFieldProps): ReactNode {
	return (
		<AuthField label={label}>
			<AuthInput {...inputProps} onChange={(event) => onChange(event.target.value)} />
		</AuthField>
	);
}
