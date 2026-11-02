import { useEffect, useState } from 'react';
import { request } from '../api/client';
import { UserOption } from '../types/models';

interface UsersState<T> {
	users: T[];
	loading: boolean;
	error: string;
}

/** Read every bounded page so a picker never silently omits users after the first 100. */
export function useUsers<T extends UserOption = UserOption>(
	path: string,
	token: string,
	revision = 0,
): UsersState<T> {
	const [state, setState] = useState<UsersState<T>>({ users: [], loading: true, error: '' });
	useEffect(() => {
		let active = true;
		setState({ users: [], loading: true, error: '' });

		async function load(): Promise<void> {
			const users: T[] = [];

			for (let offset = 0; active; offset += 100) {
				const page = await request<T[]>(`${path}?offset=${offset}&limit=100`, token);
				users.push(...page);

				if (page.length < 100) break;
			}

			if (active)
				setState({
					users: users.sort((a, b) => (a.email ?? a.fullName).localeCompare(b.email ?? b.fullName)),
					loading: false,
					error: '',
				});
		}

		void load().catch((error: unknown) => {
			if (active)
				setState({
					users: [],
					loading: false,
					error: error instanceof Error ? error.message : 'Could not load users.',
				});
		});

		return () => {
			active = false;
		};
	}, [path, token, revision]);

	return state;
}
