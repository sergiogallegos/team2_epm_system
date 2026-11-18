import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { ShellActions, useShellActions } from '../context/useShellActions';
import { ShellOutlet, useShellOutlet } from '../hooks/useShellOutlet';
import { ProjectSummary } from '../types/models';
import { HomePage } from './HomePage';

vi.mock('../hooks/useShellOutlet', () => ({ useShellOutlet: vi.fn() }));
vi.mock('../context/useShellActions', () => ({ useShellActions: vi.fn() }));

const project = (id: string): ProjectSummary =>
	({ id, name: id, status: 'ACTIVE', myRole: 'OWNER' }) as ProjectSummary;

function renderHome(projects: ProjectSummary[], isLoading = false): { onNewProject: () => void } {
	const onNewProject = vi.fn();
	vi.mocked(useShellOutlet).mockReturnValue({
		projectsState: { projects, isLoading, error: '', onRefresh: vi.fn() },
	} as unknown as ShellOutlet);
	vi.mocked(useShellActions).mockReturnValue({ onNewProject } as unknown as ShellActions);
	render(
		<MemoryRouter initialEntries={['/']}>
			<Routes>
				<Route path="/" element={<HomePage />} />
				<Route path="/projects/:projectId/list" element={<p>List page</p>} />
			</Routes>
		</MemoryRouter>,
	);

	return { onNewProject };
}

afterEach(cleanup);

describe('HomePage', () => {
	test('opens the first project in List view', () => {
		renderHome([project('first'), project('second')]);
		expect(screen.getByText('List page')).toBeTruthy();
	});

	test('asks for a first project when there is none', () => {
		const { onNewProject } = renderHome([]);
		expect(screen.getByText('Create your first project')).toBeTruthy();
		fireEvent.click(screen.getByRole('button', { name: '+ New project' }));
		expect(onNewProject).toHaveBeenCalled();
	});

	test('waits for projects before deciding', () => {
		renderHome([], true);
		expect(screen.getByText('Loading projects…')).toBeTruthy();
		expect(screen.queryByText('Create your first project')).toBeNull();
	});
});
