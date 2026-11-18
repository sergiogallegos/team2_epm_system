import { FormEvent, ReactNode, useState } from 'react';
import { changePassword } from '../../../services/account';
import { useAction } from '../../../hooks/useAction';
import { useSignedInSession } from '../../../context/useSession';
import { Button } from '../../../components/common/Button';
import { ErrorMessage } from '../../../components/common/ErrorMessage';
import { FormField } from '../../../components/common/FormField';
import { StatusMessage } from '../../../components/common/StatusMessage';
import { TextInput } from '../../../components/common/TextInput';

const MIN_LENGTH = 8;

function getProblem(next: string, confirmation: string): string {
	if (next && next.length < MIN_LENGTH) return 'Password needs at least 8 characters.';

	return confirmation && confirmation !== next ? "Passwords don't match." : '';
}

interface PasswordField {
	label: string;
	hint: string;
	value: string;
	set: (value: string) => void;
}

function PasswordFields({ fields }: { fields: PasswordField[] }): ReactNode {
	return fields.map((field) => (
		<FormField key={field.label} label={field.label}>
			<TextInput
				type="password"
				autoComplete={field.hint}
				value={field.value}
				onChange={(event) => field.set(event.target.value)}
			/>
		</FormField>
	));
}

/** The one form in Settings with a button: a password should never save on blur. */
export function ChangePasswordCard(): ReactNode {
	const { token } = useSignedInSession();
	const action = useAction();
	const [current, setCurrent] = useState('');
	const [next, setNext] = useState('');
	const [confirmation, setConfirmation] = useState('');
	const problem = getProblem(next, confirmation);
	const isIncomplete = !current || !next || !confirmation || Boolean(problem);
	const fields = [
		{ label: 'Current password', hint: 'current-password', value: current, set: setCurrent },
		{ label: 'New password', hint: 'new-password', value: next, set: setNext },
		{
			label: 'Confirm new password',
			hint: 'new-password',
			value: confirmation,
			set: setConfirmation,
		},
	];

	function submit(event: FormEvent): void {
		event.preventDefault();
		void action.run(async () => {
			await changePassword(token, current, next);
			fields.forEach((field) => field.set(''));
		}, 'Password changed.');
	}

	return (
		<form className="rounded-card border border-line bg-card px-6 py-3" onSubmit={submit}>
			<h3 className="mt-1 font-bold">Change password</h3>
			<PasswordFields fields={fields} />
			{(problem || action.error) && <ErrorMessage>{problem || action.error}</ErrorMessage>}
			{action.message && <StatusMessage>{action.message}</StatusMessage>}
			<Button type="submit" className="my-2" disabled={action.busy || isIncomplete}>
				Change password
			</Button>
		</form>
	);
}
