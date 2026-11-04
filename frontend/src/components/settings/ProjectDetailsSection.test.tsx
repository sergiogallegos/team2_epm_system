import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { deleteProject, updateProject } from '../../api/projects';
import { SessionContext } from '../../hooks/useSession';
import { Actor, ProjectRole, ProjectSummary } from '../../types/models';
import { ProjectDetailsSection } from './ProjectDetailsSection';

vi.mock('../../api/projects', () => ({ deleteProject: vi.fn(), updateProject: vi.fn() }));

const ACTOR: Actor = {
	userId: 'me',
	email: 'me@example.com',
	firstName: 'Me',
	lastName: 'Test',
	fullName: 'Me Test',
	isAdmin: false,
};
const onSaved = vi.fn().mockResolvedValue(undefined);
const onDeleted = vi.fn().mockResolvedValue(undefined);

function renderSection(myRole: ProjectRole, status = 'ACTIVE'): void {
	const project: ProjectSummary = {
		id: 'p1',
		name: 'Bridge',
		description: '',
		dueDate: '2026-12-01',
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
			<ProjectDetailsSection project={project} onSaved={onSaved} onDeleted={onDeleted} />
		</SessionContext.Provider>,
	);
}

const nameField = (): HTMLInputElement => screen.getByLabelText<HTMLInputElement>(/^Name/);
const statusField = (): HTMLSelectElement => screen.getByLabelText<HTMLSelectElement>('Status');
const deleteButton = (): HTMLButtonElement =>
	screen.getByRole<HTMLButtonElement>('button', { name: 'Delete project' });

beforeEach(() => {
	vi.clearAllMocks();
	vi.mocked(updateProject).mockResolvedValue({} as never);
	vi.mocked(deleteProject).mockResolvedValue(undefined);
});
afterEach(cleanup);

describe('ProjectDetailsSection', () => {
	test('saves a changed name when the field is left', async () => {
		renderSection('MANAGER');
		fireEvent.change(nameField(), { target: { value: 'Bridge 2' } });
		fireEvent.blur(nameField());
		await waitFor(() => expect(onSaved).toHaveBeenCalled());
		expect(updateProject).toHaveBeenCalledWith('token', 'p1', { name: 'Bridge 2' });
	});

	test('an empty name shows the message and does not save', () => {
		renderSection('MANAGER');
		fireEvent.change(nameField(), { target: { value: '  ' } });
		fireEvent.blur(nameField());
		screen.getByText('A project needs a name.');
		expect(updateProject).not.toHaveBeenCalled();
	});

	test('Clear removes the due date', async () => {
		renderSection('OWNER');
		fireEvent.click(screen.getByRole('button', { name: 'Clear' }));
		await waitFor(() => expect(onSaved).toHaveBeenCalled());
		expect(updateProject).toHaveBeenCalledWith('token', 'p1', { dueDate: null });
	});

	test('a Completed project locks everything except the status, which sends only itself', async () => {
		renderSection('MANAGER', 'COMPLETED');
		expect(nameField().disabled).toBe(true);
		expect(screen.getByLabelText<HTMLTextAreaElement>(/^Description/).disabled).toBe(true);
		expect(statusField().disabled).toBe(false);
		fireEvent.change(statusField(), { target: { value: 'ACTIVE' } });
		await waitFor(() => expect(onSaved).toHaveBeenCalled());
		expect(updateProject).toHaveBeenCalledWith('token', 'p1', { status: 'ACTIVE' });
	});

	test('a Member can change nothing', () => {
		renderSection('MEMBER');
		expect(nameField().disabled).toBe(true);
		expect(statusField().disabled).toBe(true);
		expect(deleteButton().disabled).toBe(true);
		screen.getByText('Only the Owner can delete this project.');
	});

	test('deleting needs the exact name', async () => {
		renderSection('OWNER');
		const confirm = screen.getByLabelText('Type "Bridge" to confirm');
		fireEvent.change(confirm, { target: { value: 'bridge' } });
		expect(deleteButton().disabled).toBe(true);
		fireEvent.change(confirm, { target: { value: 'Bridge' } });
		fireEvent.click(deleteButton());
		await waitFor(() => expect(onDeleted).toHaveBeenCalled());
		expect(deleteProject).toHaveBeenCalledWith('token', 'p1');
	});

	test('a Manager cannot delete, and a Completed project must be reopened first', () => {
		renderSection('MANAGER');
		expect(deleteButton().disabled).toBe(true);
		cleanup();
		renderSection('OWNER', 'COMPLETED');
		expect(deleteButton().disabled).toBe(true);
		screen.getByText('Set the project back to Active to delete it.');
	});
});
