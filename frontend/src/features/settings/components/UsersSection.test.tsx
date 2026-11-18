import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { updateUserAdmin } from '../../../services/account';
import { SessionContext } from '../../../context/useSession';
import { buildActor, buildSession } from '../../../test/builders';
import { UserOption } from '../../../types/models';
import { UsersSection } from './UsersSection';

vi.mock('../../../services/account', () => ({ updateUserAdmin: vi.fn() }));
vi.mock('../../../hooks/useUsers', () => ({
	useUsers: (_path: string, _token: string, revision: number) => {
		loads.push(revision);

		return { users: USERS, loading: false, error: '' };
	},
}));

const USERS: UserOption[] = [
	{ id: 'me', email: 'admin@example.com', fullName: 'Ada Admin', isAdmin: true },
	{ id: 'ana', email: 'ana@example.com', fullName: 'Ana Ruiz', isAdmin: false },
];
const ACTOR = buildActor({ fullName: 'Ada Admin', isAdmin: true });
let loads: number[] = [];

function renderSection(): void {
	render(
		<SessionContext.Provider value={buildSession({ actor: ACTOR })}>
			<UsersSection />
		</SessionContext.Provider>,
	);
}

const toggle = (name: string): HTMLButtonElement =>
	screen.getByRole<HTMLButtonElement>('switch', { name: `Administrator access for ${name}` });

beforeEach(() => {
	vi.clearAllMocks();
	loads = [];
});
afterEach(cleanup);

describe('UsersSection (contract 20)', () => {
	test('shows each account with its administrator access', () => {
		renderSection();
		expect(toggle('Ada Admin').getAttribute('aria-checked')).toBe('true');
		expect(toggle('Ana Ruiz').getAttribute('aria-checked')).toBe('false');
	});

	test('you cannot change your own access', () => {
		renderSection();
		screen.getByText('(you)');
		expect(toggle('Ada Admin').disabled).toBe(true);
	});

	test('granting access saves it and reloads the list', async () => {
		renderSection();
		fireEvent.click(toggle('Ana Ruiz'));
		await waitFor(() => expect(loads.at(-1)).toBe(1));
		expect(updateUserAdmin).toHaveBeenCalledWith('token', 'ana', true);
	});

	test('a refusal shows the server message on that row', async () => {
		vi.mocked(updateUserAdmin).mockRejectedValueOnce(new Error('An administrator is required.'));
		renderSection();
		fireEvent.click(toggle('Ana Ruiz'));
		await screen.findByText('An administrator is required.');
		expect(loads.at(-1)).toBe(0);
	});
});
