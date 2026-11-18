import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { removeProjectMember, updateProjectMemberRole } from '../../../services/projects';
import { SessionContext } from '../../../context/useSession';
import { buildSession } from '../../../test/builders';
import { ProjectMember, ProjectRole } from '../../../types/models';
import { MemberRow } from './MemberRow';

vi.mock('../../../services/projects', () => ({
	removeProjectMember: vi.fn(),
	updateProjectMemberRole: vi.fn(),
}));

const onChange = vi.fn().mockResolvedValue(undefined);

function renderRow(projectRole: ProjectRole, id = 'u2', canManage = true): void {
	const member: ProjectMember = {
		id,
		email: 'marco@example.com',
		fullName: 'Marco G',
		isAdmin: false,
		projectRole,
	};
	render(
		<SessionContext.Provider value={buildSession()}>
			<MemberRow
				projectId="p1"
				projectName="Bridge"
				member={member}
				openTasks={2}
				canManage={canManage}
				onChange={onChange}
			/>
		</SessionContext.Provider>,
	);
}

const openMenu = (): void => {
	fireEvent.click(screen.getByRole('button', { name: 'Actions for Marco G' }));
};

beforeEach(() => vi.clearAllMocks());
afterEach(cleanup);

describe('MemberRow', () => {
	test('a Member sees no menu', () => {
		renderRow('MEMBER', 'u2', false);
		expect(screen.queryByRole('button', { name: 'Actions for Marco G' })).toBeNull();
	});

	test('the Owner has no menu', () => {
		renderRow('OWNER');
		expect(screen.queryByRole('button', { name: 'Actions for Marco G' })).toBeNull();
	});

	test('you are tagged and cannot remove yourself from here', () => {
		renderRow('MANAGER', 'me');
		expect(screen.getByText('You')).toBeTruthy();
		openMenu();
		expect(screen.queryByRole('button', { name: 'Remove from project' })).toBeNull();
	});

	test('confirms removal with the specified warning, then removes', async () => {
		vi.mocked(removeProjectMember).mockResolvedValue(undefined);
		renderRow('MEMBER');
		openMenu();
		fireEvent.click(screen.getByRole('button', { name: 'Remove from project' }));
		screen.getByText(
			"They'll lose access to Bridge. 2 open tasks assigned to them will become unassigned. Their account stays active.",
		);
		expect(removeProjectMember).not.toHaveBeenCalled();
		fireEvent.click(screen.getByRole('button', { name: 'Remove from project' }));
		await waitFor(() => expect(onChange).toHaveBeenCalled());
		expect(removeProjectMember).toHaveBeenCalledWith('token', 'p1', 'u2');
	});

	test('changes the role through the dialog', async () => {
		vi.mocked(updateProjectMemberRole).mockResolvedValue(undefined);
		renderRow('MEMBER');
		openMenu();
		fireEvent.click(screen.getByRole('button', { name: 'Change project role' }));
		const save = screen.getByRole<HTMLButtonElement>('button', { name: 'Save role' });
		expect(save.disabled).toBe(true);
		fireEvent.click(screen.getByRole('radio', { name: /Manager/ }));
		fireEvent.click(save);
		await waitFor(() => expect(onChange).toHaveBeenCalled());
		expect(updateProjectMemberRole).toHaveBeenCalledWith('token', 'p1', 'u2', 'MANAGER');
	});
});
