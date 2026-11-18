import { createContext, useContext } from 'react';
import { Actor } from '../types/models';

export interface Session {
	token: string;
	actor: Actor | null;
	profileError: string;
	hasSignedOut: boolean;
	/** The server rejected the token, which lasts an hour; sign-in says why. */
	hasExpired: boolean;
	onSignIn: (token: string) => void;
	onSignOut: () => void;
	onProfileChange: () => Promise<void>;
}

export interface SignedInSession {
	token: string;
	actor: Actor;
	onSignOut: () => void;
	onProfileChange: () => Promise<void>;
}

export const SessionContext = createContext<Session | null>(null);

export function useSession(): Session {
	const session = useContext(SessionContext);

	if (!session) throw new Error('useSession must be used inside SessionProvider.');

	return session;
}

/**
 * The signed-in user's name, or undefined outside a session. Lists that show names use it as a
 * dependency, so renaming yourself in Settings reloads them.
 */
export function useProfileName(): string | undefined {
	return useContext(SessionContext)?.actor?.fullName;
}

/** For screens behind RequireSession, which guarantees a token and a loaded profile. */
export function useSignedInSession(): SignedInSession {
	const { token, actor, onSignOut, onProfileChange } = useSession();

	if (!actor) throw new Error('useSignedInSession must be used behind RequireSession.');

	return { token, actor, onSignOut, onProfileChange };
}
