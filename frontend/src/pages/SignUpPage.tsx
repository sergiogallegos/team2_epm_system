import { FormEvent, ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { registerUser, signIn } from '../services/auth';
import { AuthCard } from '../features/auth/components/AuthCard';
import { AuthSubmit } from '../features/auth/components/AuthSubmit';
import { AuthSwitch } from '../features/auth/components/AuthSwitch';
import { SignUpFields } from '../features/auth/components/SignUpFields';
import { ErrorMessage } from '../components/common/ErrorMessage';
import { useAction } from '../hooks/useAction';
import { AFTER_SIGN_IN, useReturnPath } from '../hooks/useReturnPath';
import { useSession } from '../context/useSession';
import { useSignUpForm } from '../features/auth/hooks/useSignUpForm';

/** Registration creates a Team Member and then signs in with the same credentials. */
export function SignUpPage(): ReactNode {
	const { token, onSignIn } = useSession();
	const returnPath = useReturnPath();
	const action = useAction();
	const form = useSignUpForm();

	if (token) return <Navigate to={returnPath} replace state={AFTER_SIGN_IN} />;

	function submit(event: FormEvent): void {
		event.preventDefault();
		const email = form.values.email.trim();
		const { password } = form.values;
		void action.run(async () => {
			await registerUser({
				email,
				firstName: form.values.firstName.trim(),
				lastName: form.values.lastName.trim(),
				password,
			});
			onSignIn(await signIn(email, password));
		});
	}

	return (
		<AuthCard
			title="Create your account"
			subtitle="Start your own projects, or join a team when someone invites you."
		>
			<form className="flex flex-col gap-4" onSubmit={submit}>
				<SignUpFields form={form} />
				{action.error && <ErrorMessage>{action.error}</ErrorMessage>}
				<AuthSubmit
					label="Create account"
					busyLabel="Creating account…"
					isBusy={action.busy}
					isDisabled={!form.isValid}
				/>
			</form>
			<AuthSwitch prompt="Already have an account?" to="/signin" label="Sign in" />
		</AuthCard>
	);
}
