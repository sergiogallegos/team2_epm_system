import { cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { ApiError } from '../../../services/client';
import { getProject } from '../../../services/projects';
import { ProjectSummary } from '../../../types/models';
import { useCurrentProject } from './useCurrentProject';
import { ProjectsState } from './useProjects';

vi.mock('../../../services/projects', () => ({ getProject: vi.fn() }));

const PROJECT: ProjectSummary = {
	id: 'p1',
	name: 'Bridge',
	description: '',
	dueDate: null,
	status: 'ACTIVE',
	memberCount: 2,
	myRole: null,
};

function listState(projects: ProjectSummary[], isLoading = false): ProjectsState {
	return { projects, isLoading, error: '', onRefresh: vi.fn().mockResolvedValue(undefined) };
}

beforeEach(() => {
	vi.mocked(getProject).mockReset();
});
afterEach(cleanup);

describe('useCurrentProject', () => {
	test('uses the list without another request', () => {
		const { result } = renderHook(() => useCurrentProject('p1', listState([PROJECT]), 'token'));
		expect(result.current.project).toBe(PROJECT);
		expect(getProject).not.toHaveBeenCalled();
	});

	test('waits for the list before reading directly', () => {
		const { result } = renderHook(() => useCurrentProject('p1', listState([], true), 'token'));
		expect(result.current.isLoading).toBe(true);
		expect(getProject).not.toHaveBeenCalled();
	});

	test('reads an unlisted project directly for the administrator override', async () => {
		vi.mocked(getProject).mockResolvedValue(PROJECT);
		const state = listState([]);
		const { result } = renderHook(() => useCurrentProject('p1', state, 'token'));
		await waitFor(() => expect(result.current.project).toEqual(PROJECT));
	});

	test.each([403, 404])('treats a %i as not found with no error', async (status) => {
		vi.mocked(getProject).mockRejectedValue(new ApiError('Denied', status));
		const state = listState([]);
		const { result } = renderHook(() => useCurrentProject('p1', state, 'token'));
		await waitFor(() => expect(result.current.isLoading).toBe(false));
		expect(result.current.project).toBeUndefined();
		expect(result.current.error).toBe('');
	});

	test('reports other failures', async () => {
		vi.mocked(getProject).mockRejectedValue(new ApiError('Server error', 500));
		const state = listState([]);
		const { result } = renderHook(() => useCurrentProject('p1', state, 'token'));
		await waitFor(() => expect(result.current.error).toBe('Server error'));
	});
});
