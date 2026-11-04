import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { useSignedInSession } from '../hooks/useSession';
import { Actor } from '../types/models';
import { WelcomePanel } from './WelcomePanel';

vi.mock('../hooks/useSession', () => ({ useSignedInSession: vi.fn() }));

function renderWelcome(actor: Partial<Actor>): void {
	vi.mocked(useSignedInSession).mockReturnValue({
		token: 'token',
		actor: {
			userId: 'me',
			email: 'me@example.com',
			firstName: 'Me',
			lastName: 'Test',
			fullName: 'Me Test',
			isAdmin: false,
			...actor,
		},
		onSignOut: vi.fn(),
		onProfileChange: vi.fn(),
	});
	render(<WelcomePanel onNewProject={vi.fn()} />);
}

afterEach(cleanup);

describe('decision 44 welcome greeting', () => {
	test('greets you by your first name', () => {
		renderWelcome({
			firstName: 'Juan',
			lastName: 'Reynosa García',
			fullName: 'Juan Reynosa García',
		});
		expect(screen.getByText('Welcome to EPMS, Juan')).toBeTruthy();
	});
});
