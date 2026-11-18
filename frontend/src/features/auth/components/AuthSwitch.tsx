import { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';

interface AuthSwitchProps {
	prompt: string;
	to: '/signin' | '/signup';
	label: string;
}

/** Moving between sign-in and sign-up keeps the page to return to. */
export function AuthSwitch({ prompt, to, label }: AuthSwitchProps): ReactNode {
	const { state } = useLocation();

	return (
		<div className="mt-3 text-center text-ink-secondary">
			{prompt}{' '}
			<Link className="font-medium text-primary underline" to={to} state={state}>
				{label}
			</Link>
		</div>
	);
}
