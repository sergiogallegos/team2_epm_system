import { FormEvent, ReactNode, useState } from 'react';
import { registerUser, signIn } from '../../../services/auth';
import { SignUpFormState, useSignUpForm } from '../hooks/useSignUpForm';
import { InvitationPreview } from '../../../types/models';
import { ErrorMessage } from '../../../components/common/ErrorMessage';
import { AuthCard } from './AuthCard';
import { AuthSubmit } from './AuthSubmit';
import { AuthTextField } from './AuthTextField';
import { InviteSummary } from './InviteSummary';
import { PasswordField } from './PasswordField';
import { SignUpFields } from './SignUpFields';

const SIGN_IN_COPY = { title: 'Sign in to join', subtitle: 'Use the account for this email.' };
const SIGN_UP_COPY = {
	title: 'Create your account to join',
	subtitle: "Set up EPMS once. After that you'll go straight to the project.",
};

interface InviteJoinFormsProps {
	preview: InvitationPreview;
	action: {
		busy: boolean;
		error: string;
		run: (work: () => Promise<void>) => Promise<void>;
	};
	join: (accessToken: string) => Promise<void>;
	onSignIn: (accessToken: string) => void;
}

interface SignInFieldsProps {
	email: string;
	password: string;
	onPasswordChange: (password: string) => void;
}

function SignInFields({ email, password, onPasswordChange }: SignInFieldsProps): ReactNode {
	return (
		<>
			<AuthTextField
				label="Email"
				type="email"
				autoComplete="email"
				maxLength={254}
				value={email}
				readOnly
				onChange={() => undefined}
			/>
			<PasswordField
				label="Password"
				autoComplete="current-password"
				value={password}
				onChange={onPasswordChange}
			/>
		</>
	);
}

/** Signing in still completes if joining fails, so the signed-in view can show why and retry. */
async function joinWithPassword(props: InviteJoinFormsProps, password: string): Promise<void> {
	const accessToken = await signIn(props.preview.email, password);

	try {
		await props.join(accessToken);
	} finally {
		props.onSignIn(accessToken);
	}
}

async function createAccountAndJoin(
	props: InviteJoinFormsProps,
	form: SignUpFormState,
): Promise<void> {
	const { password } = form.values;
	await registerUser({
		email: props.preview.email,
		firstName: form.values.firstName.trim(),
		lastName: form.values.lastName.trim(),
		password,
	});
	await joinWithPassword(props, password);
}

/**
 * Both ways in stay available: telling the visitor which one applies would let anyone who
 * creates an invitation find out whether an email is registered. The email is always fixed.
 */
export function InviteJoinForms(props: InviteJoinFormsProps): ReactNode {
	const { preview, action } = props;
	const [hasAccount, setHasAccount] = useState(false);
	const [password, setPassword] = useState('');
	const form = useSignUpForm(preview.email);

	function submit(event: FormEvent): void {
		event.preventDefault();
		void action.run(() =>
			hasAccount ? joinWithPassword(props, password) : createAccountAndJoin(props, form),
		);
	}

	return (
		<AuthCard {...(hasAccount ? SIGN_IN_COPY : SIGN_UP_COPY)}>
			<InviteSummary preview={preview} />
			<form className="flex flex-col gap-4" onSubmit={submit}>
				{hasAccount ? (
					<SignInFields email={preview.email} password={password} onPasswordChange={setPassword} />
				) : (
					<SignUpFields form={form} isEmailFixed />
				)}
				{action.error && <ErrorMessage>{action.error}</ErrorMessage>}
				<AuthSubmit
					label={hasAccount ? 'Sign in and join' : 'Create account and join'}
					busyLabel="Joining…"
					isBusy={action.busy}
					isDisabled={hasAccount ? !password : !form.isValid}
				/>
			</form>
			<button
				type="button"
				className="text-center text-primary underline max-md:min-h-11"
				onClick={() => setHasAccount(!hasAccount)}
			>
				{hasAccount ? 'New to EPMS? Create an account' : 'Already have an account? Sign in'}
			</button>
		</AuthCard>
	);
}
