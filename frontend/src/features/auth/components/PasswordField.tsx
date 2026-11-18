import { ReactNode, useState } from 'react';
import { Icon } from '../../../components/common/Icon';
import { IconButton } from '../../../components/common/IconButton';
import { AuthField } from './AuthField';
import { AuthInput } from './AuthInput';

interface PasswordFieldProps {
	label: string;
	autoComplete: 'current-password' | 'new-password';
	value: string;
	onChange: (value: string) => void;
}

/** bcrypt limits passwords to 72 bytes, so the field stops at the same length. */
export function PasswordField({
	label,
	autoComplete,
	value,
	onChange,
}: PasswordFieldProps): ReactNode {
	const [isVisible, setIsVisible] = useState(false);

	return (
		<AuthField label={label}>
			<span className="relative">
				<AuthInput
					type={isVisible ? 'text' : 'password'}
					autoComplete={autoComplete}
					maxLength={72}
					value={value}
					onChange={(event) => onChange(event.target.value)}
				/>
				<IconButton
					type="button"
					className="absolute top-1/2 right-1.5 -translate-y-1/2"
					aria-label={isVisible ? 'Hide password' : 'Show password'}
					onClick={() => setIsVisible(!isVisible)}
				>
					<Icon name={isVisible ? 'eye-off' : 'eye'} />
				</IconButton>
			</span>
		</AuthField>
	);
}
