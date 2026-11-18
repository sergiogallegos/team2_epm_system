import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { updateTask } from '../../../services/tasks';
import { Task, TaskStatus, TaskStatusDefinition } from '../../../types/models';
import { useTaskMove } from './useTaskMove';

vi.mock('../../../services/tasks', () => ({ updateTask: vi.fn() }));

const update = vi.mocked(updateTask);
const TASK: Task = {
	id: 't1',
	projectId: 'p1',
	taskNumber: 3,
	title: 'Inspect',
	description: '',
	assigneeId: null,
	priority: 'MEDIUM',
	startDate: null,
	dueDate: null,
	progress: 40,
	estimatedHours: null,
	status: 'IN_PROGRESS',
	statusId: 'doing',
	prevStatusId: null,
};
const status = (id: string, category: TaskStatus, isActive = true): TaskStatusDefinition => ({
	id,
	projectId: 'p1',
	name: id,
	category,
	color: '#0070C9',
	isActive,
	isDefault: false,
	position: 0,
	taskCount: 0,
});
const STATUSES = [status('doing', 'IN_PROGRESS'), status('done', 'DONE')];
const SAVED: Task = { ...TASK, statusId: 'done', status: 'DONE', progress: 100 };
const data = { onRefresh: vi.fn(), onTaskChange: vi.fn() };

function setup(statuses = STATUSES): { current: ReturnType<typeof useTaskMove> } {
	return renderHook(() => useTaskMove('token', statuses, data)).result;
}

beforeEach(() => {
	update.mockReset();
	data.onRefresh.mockReset().mockResolvedValue(undefined);
	data.onTaskChange.mockReset();
});
afterEach(cleanup);

describe('useTaskMove', () => {
	test('moves at once, then reports what the server set', async () => {
		update.mockResolvedValue(SAVED);
		const result = setup();
		act(() => result.current.onMove(TASK, 'done'));
		expect(data.onTaskChange).toHaveBeenCalledWith({ ...TASK, statusId: 'done', status: 'DONE' });
		await waitFor(() =>
			expect(result.current.toast?.message).toBe('#3 moved to done · progress set to 100%'),
		);
		expect(data.onTaskChange).toHaveBeenLastCalledWith(SAVED);
	});

	test('a drop on the same column does nothing', () => {
		const result = setup();
		act(() => result.current.onMove(TASK, 'doing'));
		expect(update).not.toHaveBeenCalled();
		expect(result.current.toast).toBeNull();
	});

	test('undo sends the previous status and progress together', async () => {
		update.mockResolvedValue(SAVED);
		const result = setup();
		act(() => result.current.onMove(TASK, 'done'));
		await waitFor(() => expect(result.current.toast).not.toBeNull());
		update.mockResolvedValue(TASK);
		act(() => result.current.onUndo());
		expect(result.current.toast).toBeNull();
		await waitFor(() =>
			expect(update).toHaveBeenLastCalledWith('token', 't1', { statusId: 'doing', progress: 40 }),
		);
		await waitFor(() => expect(data.onTaskChange).toHaveBeenLastCalledWith(TASK));
	});

	test('offers no undo back to a turned-off status', async () => {
		update.mockResolvedValue(SAVED);
		const result = setup([status('doing', 'IN_PROGRESS', false), status('done', 'DONE')]);
		act(() => result.current.onMove(TASK, 'done'));
		await waitFor(() => expect(result.current.toast).not.toBeNull());
		expect(result.current.toast?.undoTo).toBeNull();
	});

	test('a failure shows the server message and reloads', async () => {
		update.mockRejectedValue(new Error('You cannot move this task.'));
		const result = setup();
		act(() => result.current.onMove(TASK, 'done'));
		await waitFor(() => expect(result.current.toast?.message).toBe('You cannot move this task.'));
		expect(data.onRefresh).toHaveBeenCalled();
	});

	test('the toast leaves after 4.5 seconds', async () => {
		update.mockResolvedValue(SAVED);
		const result = setup();
		act(() => result.current.onMove(TASK, 'done'));
		await waitFor(() => expect(result.current.toast).not.toBeNull());
		vi.useFakeTimers();

		try {
			act(() => result.current.onMove(SAVED, 'doing'));
			await act(async () => {
				await vi.advanceTimersByTimeAsync(0);
			});
			await act(async () => {
				await vi.advanceTimersByTimeAsync(4400);
			});
			expect(result.current.toast).not.toBeNull();
			await act(async () => {
				await vi.advanceTimersByTimeAsync(200);
			});
			expect(result.current.toast).toBeNull();
		} finally {
			vi.useRealTimers();
		}
	});
});
