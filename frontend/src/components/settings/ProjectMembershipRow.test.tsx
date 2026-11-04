import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { leaveProject } from '../../api/projects';
import { SessionContext } from '../../hooks/useSession';
import { Actor, ProjectRole, ProjectSummary } from '../../types/models';
import { ProjectMembershipRow } from './ProjectMembershipRow';

vi.mock('../../api/projects', () => ({ leaveProject: vi.fn() }));

const ACTOR: Actor = {
	userId: 'me',
	email: 'me@example.com',
	firstName: 'Me',
	lastName: 'Test',
	fullName: 'Me Test',
	isAdmin: false,
};
const onLeft = vi.fn().mockResolvedValue(undefined);
const onClose = vi.fn();

function renderRow(myRole: ProjectRole, status = 'ACTIVE'): void {
	const project: ProjectSummary = {
		id: 'p1',
		name: 'Bridge',
		description: '',
		dueDate: null,
		status,
		memberCount: 2,
		myRole,
	};
	render(
		<SessionContext.Provider
			value={{
				token: 'token',
				actor: ACTOR,
				profileError: '',
				hasSignedOut: false,
				onSignIn: vi.fn(),
				onSignOut: vi.fn(),
				onProfileChange: vi.fn(),
			}}
		>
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
