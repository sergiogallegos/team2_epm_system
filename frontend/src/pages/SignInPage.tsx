import { FormEvent, ReactNode, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { signIn } from '../services/auth';
import { AuthCard } from '../features/auth/components/AuthCard';
import { AuthSubmit } from '../features/auth/components/AuthSubmit';
import { AuthSwitch } from '../features/auth/components/AuthSwitch';
import { AuthTextField } from '../features/auth/components/AuthTextField';
import { PasswordField } from '../features/auth/components/PasswordField';
import { ErrorMessage } from '../components/common/ErrorMessage';
import { StatusMessage } from '../components/common/StatusMessage';
import { useAction } from '../hooks/useAction';
import { AFTER_SIGN_IN, useReturnPath } from '../hooks/useReturnPath';
import { useSession } from '../context/useSession';

/** A signed-in user continues to the page that sent them here. */
export function SignInPage(): ReactNode {
	const { token, hasExpired, onSignIn } = useSession();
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
				{hasExpired && (
					<StatusMessage>Your session expired. Sign in again to continue.</StatusMessage>
				)}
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
