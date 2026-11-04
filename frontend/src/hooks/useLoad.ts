import { Dispatch, SetStateAction, useCallback, useEffect, useState } from 'react';

export interface Loaded<T> {
	/** The latest result; undefined until the first load finishes, or while there is nothing to load. */
	data: T | undefined;
	/** Why the latest load failed; a successful load or reload clears it. */
	error: Error | null;
	/** True only until the first load settles, so later reloads keep showing the current data. */
	isLoading: boolean;
	/** Loads again now. A failure rejects, so the action that asked for it can report it. */
	reload: () => Promise<void>;
	/** Changes the data locally, such as after an edit the server has already confirmed. */
	setData: Dispatch<SetStateAction<T | undefined>>;
}

const asError = (failure: unknown): Error =>
	failure instanceof Error ? failure : new Error(String(failure));

/**
 * Runs `load` whenever it or `refreshKey` changes, and keeps only the newest reply, so a slow
 * answer for an old project or account never overwrites the current one. Wrap `load` in
 * useCallback; pass null when there is nothing to load yet.
 */
export function useLoad<T>(load: (() => Promise<T>) | null, refreshKey?: unknown): Loaded<T> {
	const [data, setData] = useState<T>();
	const [error, setError] = useState<Error | null>(null);
	const [isLoading, setIsLoading] = useState(load !== null);

	useEffect(() => {
		if (!load) return;

		let isActive = true;
		load()
			.then((loaded) => {
				if (!isActive) return;

				setData(() => loaded);
				setError(null);
			})
			.catch((failure: unknown) => {
				if (isActive) setError(asError(failure));
			})
			.finally(() => {
				if (isActive) setIsLoading(false);
			});

		return () => {
			isActive = false;
		};
	}, [load, refreshKey]);

	const reload = useCallback(async (): Promise<void> => {
		if (!load) return;

		const loaded = await load();
		setData(() => loaded);
		setError(null);
	}, [load]);

	return { data, error, isLoading, reload, setData };
}
