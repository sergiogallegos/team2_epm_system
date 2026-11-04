import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, test, vi } from 'vitest';
import { useLoad } from './useLoad';

function deferred<T>(): { promise: Promise<T>; resolve: (value: T) => void } {
	let resolve!: (value: T) => void;
	const promise = new Promise<T>((done) => (resolve = done));

	return { promise, resolve };
}

describe('useLoad', () => {
	test('loads, and stays loaded while a refresh is in flight', async () => {
		const later = deferred<string>();
		const load = vi.fn().mockResolvedValueOnce('first').mockReturnValueOnce(later.promise);
		const { result, rerender } = renderHook(({ key }) => useLoad(load, key), {
			initialProps: { key: 1 },
		});
		expect(result.current.isLoading).toBe(true);
		await waitFor(() => expect(result.current.data).toBe('first'));
		rerender({ key: 2 });
		expect(result.current).toMatchObject({ data: 'first', isLoading: false });
		await act(async () => later.resolve('second'));
		expect(result.current.data).toBe('second');
	});

	test('ignores a slow reply once a newer load has started', async () => {
		const slow = deferred<string>();
		const { result, rerender } = renderHook(({ load }) => useLoad(load), {
			initialProps: { load: () => slow.promise },
		});
		rerender({ load: () => Promise.resolve('current') });
		await waitFor(() => expect(result.current.data).toBe('current'));
		await act(async () => slow.resolve('stale'));
		expect(result.current.data).toBe('current');
	});

	test('reports a failure, and a successful reload clears it', async () => {
		const load = vi.fn().mockRejectedValueOnce(new Error('Offline')).mockResolvedValue('back');
		const { result } = renderHook(() => useLoad(load));
		await waitFor(() => expect(result.current.error?.message).toBe('Offline'));
		await act(() => result.current.reload());
		expect(result.current).toMatchObject({ data: 'back', error: null });
	});

	test('does nothing without a load function', () => {
		const { result } = renderHook(() => useLoad(null));
		expect(result.current).toMatchObject({ data: undefined, isLoading: false });
	});
});
