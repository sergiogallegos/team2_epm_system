import { useCallback, useMemo } from 'react';
import { request } from '../services/client';
import { UserOption } from '../types/models';
import { useLoad } from './useLoad';
import { useProfileName } from '../context/useSession';

interface UsersState<T> {
	users: T[];
	loading: boolean;
	error: string;
}

const PAGE_SIZE = 100;
/** Stable, and assignable to any list type, so callers never see a new empty list each render. */
const NO_USERS: never[] = [];

/** Every bounded page, sorted by email (or name when the email is hidden). */
async function loadAllUsers<T extends UserOption>(path: string, token: string): Promise<T[]> {
	const users: T[] = [];

	for (let offset = 0; ; offset += PAGE_SIZE) {
		const page = await request<T[]>(`${path}?offset=${offset}&limit=${PAGE_SIZE}`, token);
		users.push(...page);

		if (page.length < PAGE_SIZE)
			return users.sort((a, b) => (a.email ?? a.fullName).localeCompare(b.email ?? b.fullName));
	}
}

/**
 * Read every bounded page so a picker never silently omits users after the first 100. Any change
 * to `revision`, such as a refreshed project object, or to your own name reads the list again.
 */
export function useUsers<T extends UserOption = UserOption>(
	path: string,
	token: string,
	revision: unknown = 0,
): UsersState<T> {
	const profileName = useProfileName();
	// One stable key for both triggers; a new array each render would reload forever.
	const refreshKey = useMemo(() => ({ revision, profileName }), [revision, profileName]);
	const load = useCallback(() => loadAllUsers<T>(path, token), [path, token]);
	const { data, error, isLoading } = useLoad(load, refreshKey);

	return { users: data ?? NO_USERS, loading: isLoading, error: error?.message ?? '' };
}
