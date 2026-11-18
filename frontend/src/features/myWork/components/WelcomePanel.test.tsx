import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { useSignedInSession } from '../../../context/useSession';
import { buildActor } from '../../../test/builders';
import { Actor } from '../../../types/models';
import { WelcomePanel } from './WelcomePanel';

vi.mock('../../../context/useSession', () => ({ useSignedInSession: vi.fn() }));

function renderWelcome(actor: Partial<Actor>): void {
	vi.mocked(useSignedInSession).mockReturnValue({
		token: 'token',
		actor: buildActor(actor),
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
