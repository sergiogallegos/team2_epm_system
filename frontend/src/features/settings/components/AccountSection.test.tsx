import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { changePassword } from '../../../services/account';
import { SessionContext } from '../../../context/useSession';
import { buildSession } from '../../../test/builders';
import { Account } from '../../../types/models';
import { AccountSection } from './AccountSection';

vi.mock('../../../services/account', () => ({ changePassword: vi.fn() }));
vi.mock('../hooks/useAccount', () => ({
	useAccount: () => ({ account: ACCOUNT, error: '', onSave }),
}));

const ACCOUNT: Account = {
	userId: 'me',
	email: 'paula@example.com',
	firstName: 'Paula',
	lastName: 'Witherspoon',
	fullName: 'Paula Witherspoon',
	isAdmin: false,
	showEmail: true,
	theme: 'WHITE',
	createdAt: '2026-10-01T12:00:00.000Z',
};
const onSave = vi.fn().mockResolvedValue(undefined);

function renderSection(): void {
	render(
		<SessionContext.Provider value={buildSession({ actor: ACCOUNT })}>
			<AccountSection />
		</SessionContext.Provider>,
	);
}

const field = (label: string): HTMLInputElement => screen.getByLabelText<HTMLInputElement>(label);
const submit = (): HTMLButtonElement =>
	screen.getByRole<HTMLButtonElement>('button', { name: 'Change password' });

function typePasswords(current: string, next: string, confirmation: string): void {
	fireEvent.change(field('Current password'), { target: { value: current } });
	fireEvent.change(field('New password'), { target: { value: next } });
	fireEvent.change(field('Confirm new password'), { target: { value: confirmation } });
}

beforeEach(() => vi.clearAllMocks());
afterEach(cleanup);

describe('profile (contract 61)', () => {
	test('saves a changed name, trimmed, when the field is left', async () => {
		renderSection();
		fireEvent.change(field('First name'), { target: { value: '  Paola ' } });
		fireEvent.blur(field('First name'));
		await waitFor(() => expect(onSave).toHaveBeenCalledWith({ firstName: 'Paola' }));
	});

	test('a blank name shows the message and does not save', () => {
		renderSection();
		fireEvent.change(field('Last name'), { target: { value: '  ' } });
		fireEvent.blur(field('Last name'));
		screen.getByText('Enter your last name.');
		expect(onSave).not.toHaveBeenCalled();
	});

	test('an unchanged name is not saved again', () => {
		renderSection();
		fireEvent.blur(field('First name'));
		expect(onSave).not.toHaveBeenCalled();
	});

	test('email is read-only', () => {
		renderSection();
		expect(field('Email').readOnly).toBe(true);
	});
});

describe('change password (contract 60)', () => {
	test('waits for all three fields', () => {
		renderSection();
		expect(submit().disabled).toBe(true);
		typePasswords('old-password', 'new-password', '');
		expect(submit().disabled).toBe(true);
	});

	test('a short or mismatched new password is explained and blocked', () => {
		renderSection();
		typePasswords('old-password', 'short', 'short');
		screen.getByText('Password needs at least 8 characters.');
		typePasswords('old-password', 'new-password', 'other-password');
		screen.getByText("Passwords don't match.");
		expect(submit().disabled).toBe(true);
	});

	test('changes the password, confirms, and clears the fields', async () => {
		renderSection();
		typePasswords('old-password', 'new-password', 'new-password');
		fireEvent.click(submit());
		await screen.findByText('Password changed.');
		expect(changePassword).toHaveBeenCalledWith('token', 'old-password', 'new-password');
		expect(field('Current password').value).toBe('');
	});

	test('a wrong current password shows the server message and keeps the fields', async () => {
		vi.mocked(changePassword).mockRejectedValueOnce(new Error('Current password is incorrect.'));
		renderSection();
		typePasswords('wrong-password', 'new-password', 'new-password');
		fireEvent.click(submit());
		await screen.findByText('Current password is incorrect.');
		expect(field('New password').value).toBe('new-password');
	});
});
