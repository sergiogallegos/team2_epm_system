import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cancelInvitation, createInvitation, regenerateInvitation } from '../../api/invitations';
import { Actor, Invitation } from '../../types/models';
import { SessionContext } from '../../hooks/useSession';
import { InvitationActions } from './InvitationActions';

vi.mock('../../api/invitations', () => ({
	cancelInvitation: vi.fn(),
	createInvitation: vi.fn(),
	regenerateInvitation: vi.fn(),
}));

const NOW = Date.UTC(2026, 10, 2, 12);
const ACTOR: Actor = {
	userId: 'u1',
	email: 'o@example.com',
	firstName: 'Owner',
	lastName: 'Test',
	fullName: 'Owner Test',
	isAdmin: false,
};
const INVITATION: Invitation = {
	id: 'i1',
	email: 'new@example.com',
	role: 'MEMBER',
	status: 'PENDING',
	lastLinkAt: new Date(NOW - 15_000).toISOString(),
	expiresAt: new Date(NOW + 86_400_000).toISOString(),
};
const onIssued = vi.fn().mockResolvedValue(undefined);
const onChange = vi.fn().mockResolvedValue(undefined);

function renderActions(invitation: Invitation): void {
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
			<InvitationActions
				projectId="p1"
				invitation={invitation}
				onIssued={onIssued}
				onChange={onChange}
			/>
		</SessionContext.Provider>,
	);
}

beforeEach(() => {
	vi.useFakeTimers({ now: NOW, toFake: ['Date', 'setInterval', 'clearInterval'] });
	vi.clearAllMocks();
});
afterEach(() => {
	cleanup();
	vi.useRealTimers();
});

describe('InvitationActions', () => {
	test('counts down, then allows regenerating', async () => {
		vi.mocked(regenerateInvitation).mockResolvedValue({ ...INVITATION, token: 'new' });
		renderActions(INVITATION);
		const button = screen.getByRole<HTMLButtonElement>('button', { name: 'Regenerate in 0:45' });
		expect(button.disabled).toBe(true);

		act(() => {
			vi.advanceTimersByTime(45_000);
		});

		const ready = screen.getByRole<HTMLButtonElement>('button', { name: 'Regenerate' });
		expect(ready.disabled).toBe(false);
		fireEvent.click(ready);
		await waitFor(() => expect(onIssued).toHaveBeenCalledWith({ ...INVITATION, token: 'new' }));
	});

	test('cancels and refreshes', async () => {
		vi.mocked(cancelInvitation).mockResolvedValue({ ...INVITATION, status: 'CANCELLED' });
		renderActions(INVITATION);
		fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
		await waitFor(() => expect(onChange).toHaveBeenCalled());
		expect(cancelInvitation).toHaveBeenCalledWith('token', 'p1', 'i1');
	});

	test('a cancelled invitation offers only inviting again, with the same role', async () => {
		vi.mocked(createInvitation).mockResolvedValue({ ...INVITATION, token: 'again' });
		renderActions({ ...INVITATION, status: 'CANCELLED', role: 'MANAGER' });
		expect(screen.queryByRole('button', { name: /Regenerate/ })).toBeNull();
		fireEvent.click(screen.getByRole('button', { name: 'Invite again' }));
		await waitFor(() => expect(onIssued).toHaveBeenCalled());
		expect(createInvitation).toHaveBeenCalledWith('token', 'p1', {
			email: 'new@example.com',
			role: 'MANAGER',
		});
	});

	test('shows why a request failed', async () => {
		vi.mocked(cancelInvitation).mockRejectedValue(new Error('No longer pending.'));
		renderActions(INVITATION);
		fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
		await waitFor(() => expect(screen.getByText('No longer pending.')).toBeTruthy());
	});
});
