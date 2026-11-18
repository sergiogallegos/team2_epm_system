import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { getProjectMetrics } from '../../../services/metrics';
import { request } from '../../../services/client';
import {
	cancelTask,
	createTask,
	deleteTask,
	restoreTask,
	updateTask,
} from '../../../services/tasks';
import { DashboardMetrics } from '../../../types/models';
import { getLocalToday } from '../../../utils/workingDays';
import { useProjectMetrics } from './useProjectMetrics';

vi.mock('../../../services/metrics', () => ({ getProjectMetrics: vi.fn() }));
vi.mock('../../../services/client', () => ({ request: vi.fn() }));

const METRICS = {
	pp: 47,
	planned: 46,
	dg: 1,
	spi: 1.02,
	proy: '2026-11-18',
	health: 90,
	startDate: '2026-10-19',
	endDate: '2026-11-20',
} as DashboardMetrics;

beforeEach(() => {
	vi.mocked(getProjectMetrics).mockReset().mockResolvedValue(METRICS);
	vi.mocked(request).mockReset().mockResolvedValue(undefined);
});
afterEach(cleanup);

describe('useProjectMetrics', () => {
	test('loads the metrics', async () => {
		const { result } = renderHook(() => useProjectMetrics('p1', 'token', 0));
		await waitFor(() => expect(result.current).toEqual(METRICS));
		expect(getProjectMetrics).toHaveBeenCalledWith('token', 'p1', getLocalToday());
	});

	test.each([
		['creating', () => createTask('token', 'p1', { title: 'New' })],
		['updating', () => updateTask('token', 't1', { progress: 50 })],
		['cancelling', () => cancelTask('token', 't1')],
		['restoring', () => restoreTask('token', 't1')],
		['deleting', () => deleteTask('token', 't1')],
	])('reloads after %s a task', async (_name, write) => {
		const { result } = renderHook(() => useProjectMetrics('p1', 'token', 0));
		await waitFor(() => expect(result.current).toEqual(METRICS));

		await act(async () => {
			await write();
		});

		expect(getProjectMetrics).toHaveBeenCalledTimes(2);
	});

	test('does not reload after a failed write', async () => {
		const { result } = renderHook(() => useProjectMetrics('p1', 'token', 0));
		await waitFor(() => expect(result.current).toEqual(METRICS));
		vi.mocked(request).mockRejectedValue(new Error('refused'));

		await act(async () => {
			await expect(updateTask('token', 't1', { progress: 50 })).rejects.toThrow('refused');
		});

		expect(getProjectMetrics).toHaveBeenCalledTimes(1);
	});

	test('reloads when statuses change', async () => {
		const { result, rerender } = renderHook(
			({ revision }) => useProjectMetrics('p1', 'token', revision),
			{ initialProps: { revision: 0 } },
		);
		await waitFor(() => expect(result.current).toEqual(METRICS));

		rerender({ revision: 1 });

		await waitFor(() => expect(getProjectMetrics).toHaveBeenCalledTimes(2));
	});

	test('ignores a slower, older response', async () => {
		let resolveOlder: (metrics: DashboardMetrics) => void = () => undefined;
		vi.mocked(getProjectMetrics).mockReturnValueOnce(
			new Promise((resolve) => {
				resolveOlder = resolve;
			}),
		);
		const newer = { ...METRICS, pp: 60 };
		vi.mocked(getProjectMetrics).mockResolvedValueOnce(newer);
		const { result } = renderHook(() => useProjectMetrics('p1', 'token', 0));

		await act(async () => {
			await updateTask('token', 't1', { progress: 60 });
		});
		await waitFor(() => expect(result.current).toEqual(newer));
		await act(async () => resolveOlder(METRICS));

		expect(result.current).toEqual(newer);
	});

	test('keeps the last values when a reload fails', async () => {
		const { result } = renderHook(() => useProjectMetrics('p1', 'token', 0));
		await waitFor(() => expect(result.current).toEqual(METRICS));
		vi.mocked(getProjectMetrics).mockRejectedValue(new Error('offline'));

		await act(async () => {
			await updateTask('token', 't1', { progress: 50 });
		});

		expect(result.current).toEqual(METRICS);
	});

	test("does not show another project's values while loading", async () => {
		const { result, rerender } = renderHook(
			({ projectId }) => useProjectMetrics(projectId, 'token', 0),
			{ initialProps: { projectId: 'p1' } },
		);
		await waitFor(() => expect(result.current).toEqual(METRICS));
		vi.mocked(getProjectMetrics).mockReturnValue(new Promise(() => undefined));

		rerender({ projectId: 'p2' });

		expect(result.current).toBeNull();
	});
});
