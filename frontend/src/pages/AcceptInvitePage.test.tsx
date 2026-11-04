import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { registerUser, signIn } from '../api/auth';
import { ApiError } from '../api/client';
import { acceptInvitation, getInvitationPreview } from '../api/invitations';
import { Session, SessionContext } from '../hooks/useSession';
import { Actor, InvitationPreview } from '../types/models';
import { AcceptInvitePage } from './AcceptInvitePage';

vi.mock('../api/auth', () => ({ registerUser: vi.fn(), signIn: vi.fn() }));
vi.mock('../api/invitations', () => ({ acceptInvitation: vi.fn(), getInvitationPreview: vi.fn() }));

const PREVIEW: InvitationPreview = {
	email: 'new@example.com',
	role: 'MANAGER',
	projectName: 'Bridge',
	inviterName: 'Juan R',
	expiresAt: '2026-11-09T12:00:00.000Z',
};
const JOINED = { projectId: 'p1', projectName: 'Bridge', role: 'MANAGER' } as const;
const SIGNED_OUT: Session = {
	token: '',
	actor: null,
	profileError: '',
	hasSignedOut: false,
	onSignIn: vi.fn(),
	onSignOut: vi.fn(),
	onProfileChange: vi.fn(),
};
const actor = (email: string): Actor => ({
	userId: 'u1',
	email,
	firstName: 'Someone',
	lastName: 'Test',
	fullName: 'Someone Test',
	isAdmin: false,
});

function renderPage(session: Session = SIGNED_OUT): void {
	render(
		<SessionContext.Provider value={session}>
			<MemoryRouter initialEntries={['/invite/secret']}>
				<Routes>
					<Route path="/invite/:token" element={<AcceptInvitePage />} />
				</Routes>
			</MemoryRouter>
		</SessionContext.Provider>,
	);
}

const type = (label: string, value: string): void => {
	fireEvent.change(screen.getByLabelText(label), { target: { value } });
};

beforeEach(() => {
	vi.clearAllMocks();
	vi.mocked(getInvitationPreview).mockResolvedValue(PREVIEW);
	vi.mocked(signIn).mockResolvedValue('access');
	vi.mocked(acceptInvitation).mockResolvedValue(JOINED);
});
afterEach(cleanup);

describe('AcceptInvitePage', () => {
	test('a 404 shows the invalid link message, naming nobody', async () => {
		vi.mocked(getInvitationPreview).mockRejectedValue(new ApiError('Gone', 404));
		renderPage();
		await screen.findByText('This invitation is no longer valid');
		screen.getByText(/Ask the person who invited you to send you a new invitation/);
	});

	test('another failure is not reported as an invalid link', async () => {
		vi.mocked(getInvitationPreview).mockRejectedValue(new ApiError('Server down', 500));
		renderPage();
		await screen.findByText('Server down');
		expect(screen.queryByText('This invitation is no longer valid')).toBeNull();
	});

	test('shows the project, inviter, and role with the email fixed', async () => {
		renderPage();
		await screen.findByText('Bridge');
		screen.getByText(/Juan R invited you as a/);
		const email = screen.getByLabelText<HTMLInputElement>('Email');
		expect(email.value).toBe('new@example.com');
		expect(email.readOnly).toBe(true);
	});

	test('signing up registers with the invited email, joins, and confirms', async () => {
		renderPage();
		await screen.findByText('Bridge');
		type('First name', ' Paula ');
		type('Last name', ' Witherspoon ');
		type('Password', 'long-password');
		type('Confirm password', 'long-password');
		fireEvent.click(screen.getByRole('button', { name: 'Create account and join' }));
		await screen.findByText("You're in.");
		screen.getByText('You joined Bridge as a Manager.');
		expect(registerUser).toHaveBeenCalledWith({
			email: 'new@example.com',
			firstName: 'Paula',
			lastName: 'Witherspoon',
			password: 'long-password',
		});
		expect(acceptInvitation).toHaveBeenCalledWith('access', 'secret');
		expect(SIGNED_OUT.onSignIn).toHaveBeenCalledWith('access');
	});

	test('someone with an account signs in without registering', async () => {
		renderPage();
		fireEvent.click(await screen.findByRole('button', { name: /Already have an account/ }));
		type('Password', 'their-password');
		fireEvent.click(screen.getByRole('button', { name: 'Sign in and join' }));
		await screen.findByText("You're in.");
		expect(registerUser).not.toHaveBeenCalled();
		expect(signIn).toHaveBeenCalledWith('new@example.com', 'their-password');
	});

	test('a failed sign-in shows why and joins nothing', async () => {
		vi.mocked(signIn).mockRejectedValue(new Error('Invalid email or password.'));
		renderPage();
		fireEvent.click(await screen.findByRole('button', { name: /Already have an account/ }));
		type('Password', 'wrong-password');
		fireEvent.click(screen.getByRole('button', { name: 'Sign in and join' }));
		await screen.findByText('Invalid email or password.');
		expect(acceptInvitation).not.toHaveBeenCalled();
	});

	test('still signs in when joining fails, so the user can retry', async () => {
		vi.mocked(acceptInvitation).mockRejectedValue(new Error('Try later.'));
		renderPage();
		fireEvent.click(await screen.findByRole('button', { name: /Already have an account/ }));
		type('Password', 'their-password');
		fireEvent.click(screen.getByRole('button', { name: 'Sign in and join' }));
		await waitFor(() => expect(SIGNED_OUT.onSignIn).toHaveBeenCalledWith('access'));
	});

	test('a signed-in user with the invited email joins with one click', async () => {
		renderPage({ ...SIGNED_OUT, token: 'current', actor: actor('new@example.com') });
		fireEvent.click(await screen.findByRole('button', { name: 'Join project' }));
		await screen.findByText("You're in.");
		expect(acceptInvitation).toHaveBeenCalledWith('current', 'secret');
	});

	test('a signed-in user with another email cannot join and can log out', async () => {
		const session = { ...SIGNED_OUT, token: 'current', actor: actor('other@example.com') };
		renderPage(session);
		fireEvent.click(await screen.findByRole('button', { name: 'Log out' }));
		expect(session.onSignOut).toHaveBeenCalled();
		expect(screen.queryByRole('button', { name: 'Join project' })).toBeNull();
		expect(acceptInvitation).not.toHaveBeenCalled();
	});
});
