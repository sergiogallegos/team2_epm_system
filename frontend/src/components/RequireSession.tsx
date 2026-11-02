import { ReactNode } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useSession } from '../hooks/useSession';
import { Button } from './ui/Button';
import { ErrorMessage } from './ui/ErrorMessage';
import { PageContent } from './ui/PageContent';
import { StatusMessage } from './ui/StatusMessage';

/** A refresh returns to the same URL after sign-in; choosing Sign out does not. */
export function RequireSession(): ReactNode {
	const { token, actor, profileError, hasSignedOut, onSignOut } = useSession();
	const location = useLocation();

	if (!token) {
		const from = `${location.pathname}${location.search}`;

		return <Navigate to="/signin" replace state={hasSignedOut ? null : { from }} />;
	}

	if (profileError)
		return (
			<PageContent>
				<ErrorMessage>{profileError}</ErrorMessage>
				<Button variant="secondary" onClick={onSignOut}>
					Sign out
				</Button>
			</PageContent>
		);

	if (!actor)
		return (
			<PageContent>
				<StatusMessage>Loading profile…</StatusMessage>
			</PageContent>
		);

	return <Outlet />;
}
