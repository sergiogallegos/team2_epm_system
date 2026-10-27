import { ReactNode, useState } from 'react';
import { request } from '../api/client';
import { ActionForm } from '../components/ActionForm';

interface LoginPageProps {
	onLogin: (token: string) => void;
}

/** Registration creates a Team Member and then signs in with the same credentials. */
export function LoginPage({ onLogin }: LoginPageProps): ReactNode {
	const [register, setRegister] = useState(false);

	async function submit(values: Record<string, string>): Promise<void> {
		if (register) await request('/auth/register', '', 'POST', values);

		const result = await request<{ accessToken: string }>('/auth/login', '', 'POST', values);
		onLogin(result.accessToken);
	}

	return (
		<main className="login">
			<p className="eyebrow">TEAM 2 · ENGINEERING PROJECT MANAGEMENT</p>
			<h1>Keep the work clear.</h1>
			<p>Projects, assignments, and progress in one place.</p>
			<section>
				<h2>{register ? 'Create an account' : 'Sign in'}</h2>
				<ActionForm label={register ? 'Register and sign in' : 'Sign in'} onSave={submit}>
					<label>
						Email
						<input name="email" type="email" autoComplete="email" required maxLength={254} />
					</label>
					<label>
						Password
						<input
							name="password"
							type="password"
							autoComplete={register ? 'new-password' : 'current-password'}
							minLength={register ? 8 : 1}
							maxLength={72}
							required
						/>
					</label>
				</ActionForm>
				<button className="secondary" onClick={() => setRegister(!register)}>
					{register ? 'Already have an account? Sign in' : 'New here? Create an account'}
				</button>
			</section>
		</main>
	);
}
