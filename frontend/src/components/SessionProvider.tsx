import { ReactNode, useEffect, useMemo, useState } from 'react';
import { getProfile } from '../api/auth';
import { SessionContext, Session } from '../hooks/useSession';
import { Actor } from '../types/models';
import { applyTheme } from '../types/theme';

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

/** The token stays in React memory, so refreshing the page signs the user out. */
export function SessionProvider({ children }: SessionProviderProps): ReactNode {
	const [token, setToken] = useState('');
	const [actor, setActor] = useState<Actor | null>(null);
	const [profileError, setProfileError] = useState('');
	const [hasSignedOut, setHasSignedOut] = useState(false);

	useProfileLoader(token, setActor, setProfileError);
	// Decision 45: the theme follows the account, so it applies as soon as the profile loads.
	useEffect(() => applyTheme(actor?.theme), [actor?.theme]);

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
			onProfileChange: async () => setActor(await getProfile(token)),
		}),
		[token, actor, profileError, hasSignedOut],
	);

	return <SessionContext.Provider value={session}>{children}</SessionContext.Provider>;
}
