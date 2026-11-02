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
