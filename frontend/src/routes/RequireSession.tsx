import { ReactNode } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useSession } from '../context/useSession';
import { Button } from '../components/common/Button';
import { ErrorMessage } from '../components/common/ErrorMessage';
import { PageContent } from '../components/common/PageContent';
import { StatusMessage } from '../components/common/StatusMessage';

/** A refresh returns to the same URL after sign-in; choosing Log out does not. */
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
					Log out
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
