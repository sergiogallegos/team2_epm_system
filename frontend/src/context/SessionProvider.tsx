import { ReactNode, useCallback, useEffect, useMemo, useState } from 'react';
import { getProfile } from '../services/auth';
import { setExpiredTokenHandler } from '../services/client';
import { SessionContext, Session } from './useSession';
import { Actor } from '../types/models';
import { applyTheme } from '../utils/theme';

interface SessionProviderProps {
	children: ReactNode;
}

/** Loads the signed-in user's profile whenever the token changes. */
function useProfileLoader(
	token: string,
	setActor: (actor: Actor) => void,
	setProfileError: (error: string) => void,
): void {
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
	}, [token, setActor, setProfileError]);
}

/** An expired token ends the session but, like a refresh, keeps the URL to return to. */
function useExpiredToken(token: string, onExpire: () => void): void {
	useEffect(() => {
		setExpiredTokenHandler((expiredToken) => {
			// A late reply for an older token must not end a newer session.
			if (expiredToken === token) onExpire();
		});

		return () => setExpiredTokenHandler(null);
	}, [token, onExpire]);
}

/** The token stays in React memory, so refreshing the page signs the user out. */
export function SessionProvider({ children }: SessionProviderProps): ReactNode {
	const [token, setToken] = useState('');
	const [actor, setActor] = useState<Actor | null>(null);
	const [profileError, setProfileError] = useState('');
	const [hasSignedOut, setHasSignedOut] = useState(false);
	const [hasExpired, setHasExpired] = useState(false);
	const expire = useCallback(() => {
		setHasExpired(true);
		setToken('');
		setActor(null);
		setProfileError('');
	}, []);

	useProfileLoader(token, setActor, setProfileError);
	useExpiredToken(token, expire);
	// Decision 45: the theme follows the account, so it applies as soon as the profile loads.
	useEffect(() => applyTheme(actor?.theme), [actor?.theme]);

	const session = useMemo<Session>(
		() => ({
			token,
			actor,
			profileError,
			hasSignedOut,
			hasExpired,
			onSignIn: (nextToken) => {
				setHasSignedOut(false);
				setHasExpired(false);
				setToken(nextToken);
			},
			onSignOut: () => {
				setHasSignedOut(true);
				setHasExpired(false);
				setToken('');
				setActor(null);
				setProfileError('');
			},
			onProfileChange: async () => setActor(await getProfile(token)),
		}),
		[token, actor, profileError, hasSignedOut, hasExpired],
	);

	return <SessionContext.Provider value={session}>{children}</SessionContext.Provider>;
}
