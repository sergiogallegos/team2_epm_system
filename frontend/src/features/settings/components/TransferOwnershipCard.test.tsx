import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { transferOwnership } from '../../../services/projects';
import { SessionContext } from '../../../context/useSession';
import { buildActor, buildProject, buildSession } from '../../../test/builders';
import { ProjectMember, ProjectRole } from '../../../types/models';
import { TransferOwnershipCard } from './TransferOwnershipCard';

vi.mock('../../../services/projects', () => ({ transferOwnership: vi.fn() }));
vi.mock('../../../hooks/useUsers', () => ({
	useUsers: () => ({ users: MEMBERS, loading: false, error: '' }),
}));

const MEMBERS: ProjectMember[] = [
	{ id: 'me', email: 'me@example.com', fullName: 'Me Test', isAdmin: false, projectRole: 'OWNER' },
	{
		id: 'ana',
		email: 'ana@example.com',
		fullName: 'Ana Ruiz',
		isAdmin: false,
		projectRole: 'MEMBER',
	},
];
const onSaved = vi.fn().mockResolvedValue(undefined);

function renderCard(myRole: ProjectRole | null, isAdmin = false, status = 'ACTIVE'): void {
	const actor = buildActor({ isAdmin });
	const project = buildProject({ status, myRole });
	render(
		<SessionContext.Provider value={buildSession({ actor })}>
			<TransferOwnershipCard project={project} onSaved={onSaved} />
		</SessionContext.Provider>,
	);
}

const newOwner = (): HTMLSelectElement => screen.getByLabelText<HTMLSelectElement>('New Owner');
const button = (name: string): HTMLButtonElement =>
	screen.getByRole<HTMLButtonElement>('button', { name });

beforeEach(() => vi.clearAllMocks());
afterEach(cleanup);

describe('TransferOwnershipCard (contract 58)', () => {
	test('offers every member except the current Owner', () => {
		renderCard('OWNER');
		const options = [...newOwner().options].map((option) => option.text);
		expect(options).toEqual(['Select a member', 'Ana Ruiz']);
	});

	test('asks first, then transfers and refreshes', async () => {
		renderCard('OWNER');
		expect(button('Transfer…').disabled).toBe(true);
		fireEvent.change(newOwner(), { target: { value: 'ana' } });
		fireEvent.click(button('Transfer…'));
		screen.getByText('Make Ana Ruiz the Owner?');
		fireEvent.click(button('Transfer ownership'));
		await waitFor(() => expect(onSaved).toHaveBeenCalledOnce());
		expect(transferOwnership).toHaveBeenCalledWith('token', 'p1', 'ana');
	});

	test('Keep ownership changes nothing', () => {
		renderCard('OWNER');
		fireEvent.change(newOwner(), { target: { value: 'ana' } });
		fireEvent.click(button('Transfer…'));
		fireEvent.click(button('Keep ownership'));
		expect(transferOwnership).not.toHaveBeenCalled();
		expect(button('Transfer…')).toBeTruthy();
	});

	test('a Manager is locked out and told why', () => {
		renderCard('MANAGER');
		expect(newOwner().disabled).toBe(true);
		expect(button('Transfer…').disabled).toBe(true);
		screen.getByText('Only the Owner can do this.');
	});

	test('an administrator who is not the Owner can transfer, and is told why', () => {
		renderCard(null, true);
		expect(newOwner().disabled).toBe(false);
		screen.getByText("You aren't the Owner. Your administrator role lets you transfer it.");
	});

	test('a Completed project is locked, even for the Owner', () => {
		renderCard('OWNER', false, 'COMPLETED');
		expect(newOwner().disabled).toBe(true);
	});
});
