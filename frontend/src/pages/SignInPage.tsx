import { FormEvent, ReactNode, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { signIn } from '../api/auth';
import { AuthCard } from '../components/auth/AuthCard';
import { AuthSubmit } from '../components/auth/AuthSubmit';
import { AuthSwitch } from '../components/auth/AuthSwitch';
import { AuthTextField } from '../components/auth/AuthTextField';
import { PasswordField } from '../components/auth/PasswordField';
import { ErrorMessage } from '../components/ui/ErrorMessage';
import { useAction } from '../hooks/useAction';
import { AFTER_SIGN_IN, useReturnPath } from '../hooks/useReturnPath';
import { useSession } from '../hooks/useSession';

/** A signed-in user continues to the page that sent them here. */
export function SignInPage(): ReactNode {
	const { token, onSignIn } = useSession();
	const returnPath = useReturnPath();
	const action = useAction();
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');

	if (token) return <Navigate to={returnPath} replace state={AFTER_SIGN_IN} />;

	function submit(event: FormEvent): void {
		event.preventDefault();
		void action.run(async () => onSignIn(await signIn(email, password)));
	}

	return (
		<AuthCard title="Welcome back" subtitle="Sign in to continue">
			<form className="flex flex-col gap-4" onSubmit={submit}>
				<AuthTextField
					label="Email"
					type="email"
					autoComplete="email"
					placeholder="you@example.com"
					maxLength={254}
					value={email}
					onChange={setEmail}
				/>
				<PasswordField
					label="Password"
					autoComplete="current-password"
					value={password}
					onChange={setPassword}
				/>
				{action.error && <ErrorMessage>{action.error}</ErrorMessage>}
				<AuthSubmit label="Sign in" busyLabel="Signing in…" isBusy={action.busy} />
			</form>
			<AuthSwitch prompt="Don't have an account?" to="/signup" label="Sign up" />
		</AuthCard>
	);
}
