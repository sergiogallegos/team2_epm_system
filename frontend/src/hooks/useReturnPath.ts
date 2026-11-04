import { useLocation } from 'react-router-dom';

/** Only same-site paths are accepted, so a crafted state can never leave the application. */
export function getReturnPath(state: unknown): string {
	if (typeof state === 'object' && state && 'from' in state) {
		const { from } = state;

		if (typeof from === 'string' && from.startsWith('/') && !from.startsWith('//')) return from;
	}

	return '/';
}

/** Where to go after signing in, as recorded by RequireSession. */
export function useReturnPath(): string {
	return getReturnPath(useLocation().state);
}

/** Marks the redirect that follows signing in, so a stale return path can be told apart. */
export const AFTER_SIGN_IN = { isAfterSignIn: true };

/**
 * True right after signing in. The return path may belong to whoever was signed in before, such as
 * another account on a shared computer, so a project the new user can't open is skipped.
 */
export function isAfterSignIn(state: unknown): boolean {
	return typeof state === 'object' && state !== null && 'isAfterSignIn' in state;
}
