import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { leaveProject } from '../../../services/projects';
import { SessionContext } from '../../../context/useSession';
import { buildProject, buildSession } from '../../../test/builders';
import { ProjectRole } from '../../../types/models';
import { ProjectMembershipRow } from './ProjectMembershipRow';

vi.mock('../../../services/projects', () => ({ leaveProject: vi.fn() }));

const onLeft = vi.fn().mockResolvedValue(undefined);
const onClose = vi.fn();

function renderRow(myRole: ProjectRole, status = 'ACTIVE'): void {
	const project = buildProject({ status, myRole });
	render(
		<SessionContext.Provider value={buildSession()}>
			<MemoryRouter>
				<ProjectMembershipRow project={project} isCurrent onLeft={onLeft} onClose={onClose} />
			</MemoryRouter>
		</SessionContext.Provider>,
	);
}

const leaveButton = (): HTMLButtonElement =>
	screen.getByRole<HTMLButtonElement>('button', { name: 'Leave' });

beforeEach(() => vi.clearAllMocks());
afterEach(cleanup);

describe('ProjectMembershipRow', () => {
	test('an Owner cannot leave, and sees why', () => {
		renderRow('OWNER');
		expect(leaveButton().disabled).toBe(true);
		screen.getByText("Owners can't leave.");
	});

	test('nobody can leave a Completed project', () => {
		renderRow('MEMBER', 'COMPLETED');
		expect(leaveButton().disabled).toBe(true);
		screen.getByText('Completed projects are read-only.');
	});

	test('leaving asks first, then leaves and closes Settings', async () => {
		vi.mocked(leaveProject).mockResolvedValue(undefined);
		renderRow('MANAGER');
		fireEvent.click(leaveButton());
		expect(leaveProject).not.toHaveBeenCalled();
		fireEvent.click(screen.getByRole('button', { name: 'Leave project' }));
		await waitFor(() => expect(onClose).toHaveBeenCalled());
		expect(leaveProject).toHaveBeenCalledWith('token', 'p1');
		expect(onLeft).toHaveBeenCalled();
	});

	test('choosing Stay changes nothing', () => {
		renderRow('MEMBER');
		fireEvent.click(leaveButton());
		fireEvent.click(screen.getByRole('button', { name: 'Stay' }));
		expect(leaveProject).not.toHaveBeenCalled();
	});

	test('Manage members appears only for Owners and Managers', () => {
		renderRow('MEMBER');
		expect(screen.queryByRole('link', { name: 'Manage members' })).toBeNull();
		cleanup();
		renderRow('MANAGER');
		screen.getByRole('link', { name: 'Manage members' });
	});
});
