import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { updateTask } from '../../../services/tasks';
import { Task } from '../../../types/models';
import { useTaskAutosave } from './useTaskAutosave';

vi.mock('../../../services/tasks', () => ({ updateTask: vi.fn() }));

const TASK: Task = {
	id: 't1',
	projectId: 'p1',
	taskNumber: 1,
	title: 'Inspect',
	description: '',
	assigneeId: null,
	priority: 'MEDIUM',
	startDate: null,
	dueDate: null,
	progress: 0,
	estimatedHours: null,
	status: 'TODO',
	statusId: 'todo',
	prevStatusId: null,
};

function setup(): { current: ReturnType<typeof useTaskAutosave> & { task: Task } } {
	return renderHook(() => {
		const [task, setTask] = useState(TASK);

		return { ...useTaskAutosave(task, 'token', setTask), task };
	}).result;
}

beforeEach(() => {
	vi.mocked(updateTask).mockReset();
});
afterEach(cleanup);

describe('useTaskAutosave', () => {
	test('shows a change at once and then the server response', async () => {
		let resolve: (task: Task) => void = () => undefined;
		vi.mocked(updateTask).mockReturnValue(new Promise((done) => (resolve = done)));
		const result = setup();
		act(() => result.current.onSave({ status: 'DONE' }));
		expect(result.current.task.status).toBe('DONE');
		expect(result.current.saveState).toBe('saving');
		await act(async () => resolve({ ...TASK, status: 'DONE', progress: 100 }));
		await waitFor(() => expect(result.current.saveState).toBe('saved'));
		expect(result.current.task.progress).toBe(100);
	});

	test('sends edits one at a time, in order', async () => {
		const calls: number[] = [];
		const open: (() => void)[] = [];
		vi.mocked(updateTask).mockImplementation(async (_token, _id, changes) => {
			calls.push(changes.progress as number);
			await new Promise<void>((done) => open.push(done));

			return { ...TASK, progress: changes.progress as number };
		});
		const result = setup();
		act(() => {
			result.current.onSave({ progress: 10 });
			result.current.onSave({ progress: 20 });
		});
		await waitFor(() => expect(calls).toEqual([10]));
		await act(async () => open[0]());
		await waitFor(() => expect(calls).toEqual([10, 20]));
		expect(result.current.task.progress).toBe(20);
		await act(async () => open[1]());
		await waitFor(() => expect(result.current.saveState).toBe('saved'));
		expect(result.current.task.progress).toBe(20);
	});

	test('restores the confirmed task and reports a failure', async () => {
		vi.mocked(updateTask).mockRejectedValue(new Error('Not allowed.'));
		const result = setup();
		act(() => result.current.onSave({ title: 'Rejected' }));
		await waitFor(() => expect(result.current.saveState).toBe('error'));
		await waitFor(() => expect(result.current.task.title).toBe('Inspect'));
		expect(result.current.error).toBe('Not allowed.');
	});
});
