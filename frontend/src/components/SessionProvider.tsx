import { ReactNode, useEffect, useMemo, useState } from 'react';
import { getProfile } from '../api/auth';
import { SessionContext, Session } from '../hooks/useSession';
import { Actor } from '../types/models';

interface SessionProviderProps {
	children: ReactNode;
}

/** The token stays in React memory, so refreshing the page signs the user out. */
export function SessionProvider({ children }: SessionProviderProps): ReactNode {
	const [token, setToken] = useState('');
	const [actor, setActor] = useState<Actor | null>(null);
	const [profileError, setProfileError] = useState('');
	const [hasSignedOut, setHasSignedOut] = useState(false);

	useEffect(() => {
		if (!token) return;

		let isActive = true;
		getProfile(token)
			.then((profile) => {
				if (isActive) setActor(profile);
			})
			.catch((failure: Error) => {
				if (isActive) setProfileError(failure.message);
			});

		return () => {
			isActive = false;
		};
	}, [token]);

	const session = useMemo<Session>(
		() => ({
			token,
			actor,
			profileError,
			hasSignedOut,
			onSignIn: (nextToken) => {
				setHasSignedOut(false);
				setToken(nextToken);
			},
			onSignOut: () => {
				setHasSignedOut(true);
				setToken('');
				setActor(null);
				setProfileError('');
			},
		}),
		[token, actor, profileError, hasSignedOut],
	);

	return <SessionContext.Provider value={session}>{children}</SessionContext.Provider>;
}
