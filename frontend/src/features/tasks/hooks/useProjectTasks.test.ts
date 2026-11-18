import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { getTaskCounts, listAllTasks } from '../../../services/tasks';
import { Task } from '../../../types/models';
import { useProjectTasks } from './useProjectTasks';

vi.mock('../../../services/tasks', () => ({ getTaskCounts: vi.fn(), listAllTasks: vi.fn() }));

const TASK = { id: 't1', assigneeId: 'u1', status: 'IN_PROGRESS', statusId: 's2' } as Task;
const REQUEST = { query: '', revision: 0 };

beforeEach(() => {
	vi.mocked(listAllTasks).mockReset().mockResolvedValue([TASK]);
	vi.mocked(getTaskCounts)
		.mockReset()
		.mockResolvedValue([{ assigneeId: 'u1', count: 1 }]);
});
afterEach(cleanup);

describe('useProjectTasks', () => {
	test('reloads the open counts when a task changes, so reassigning one moves its count', async () => {
		const { result } = renderHook(() => useProjectTasks('p1', 'token', REQUEST));
		await waitFor(() =>
			expect(result.current.taskCounts).toEqual([{ assigneeId: 'u1', count: 1 }]),
		);
		vi.mocked(getTaskCounts).mockResolvedValue([]);

		act(() => result.current.onTaskChange({ ...TASK, assigneeId: null }));

		await waitFor(() => expect(result.current.taskCounts).toEqual([]));
		expect(result.current.tasks[0].assigneeId).toBeNull();
		expect(getTaskCounts).toHaveBeenCalledTimes(2);
		expect(getTaskCounts).toHaveBeenCalledWith('token', 'p1', false);
	});
});

test('counts cancelled tasks only when the List shows them', async () => {
	renderHook(() => useProjectTasks('p1', 'token', { ...REQUEST, includeCancelled: true }));
	await waitFor(() => expect(getTaskCounts).toHaveBeenCalledWith('token', 'p1', true));
});
