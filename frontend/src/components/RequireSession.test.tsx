import { cleanup, render, screen } from '@testing-library/react';
import { ReactNode } from 'react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { Session, SessionContext } from '../hooks/useSession';
import { SignInPage } from '../pages/SignInPage';
import { Actor } from '../types/models';
import { RequireSession } from './RequireSession';

const ACTOR: Actor = {
	userId: 'user-id',
	email: 'paula@example.com',
	firstName: 'Paula',
	lastName: 'Witherspoon',
	fullName: 'Paula Witherspoon',
	isAdmin: false,
};

const SIGNED_OUT: Session = {
	token: '',
	actor: null,
	profileError: '',
	hasSignedOut: false,
	onSignIn: vi.fn(),
	onSignOut: vi.fn(),
	onProfileChange: vi.fn(),
};

function CurrentState(): ReactNode {
	return <p>state:{JSON.stringify(useLocation().state)}</p>;
}

function renderAt(path: string, session: Session): void {
	render(
		<SessionContext.Provider value={session}>
			<MemoryRouter initialEntries={[path]}>
				<Routes>
					<Route path="/signin" element={<CurrentState />} />
					<Route element={<RequireSession />}>
						<Route path="/projects/:id/board" element={<p>board page</p>} />
					</Route>
				</Routes>
			</MemoryRouter>
		</SessionContext.Provider>,
	);
}

afterEach(cleanup);

describe('RequireSession', () => {
	test('sends a signed-out visitor to sign-in and remembers the URL', () => {
		renderAt('/projects/1/board', SIGNED_OUT);
		expect(screen.getByText('state:{"from":"/projects/1/board"}')).toBeTruthy();
	});

	test('does not remember the URL after choosing Log out', () => {
		renderAt('/projects/1/board', { ...SIGNED_OUT, hasSignedOut: true });
		expect(screen.getByText('state:null')).toBeTruthy();
	});

	test('waits for the profile before showing the page', () => {
		renderAt('/projects/1/board', { ...SIGNED_OUT, token: 'token' });
		expect(screen.getByRole('status').textContent).toBe('Loading profile…');
	});

	test('reports a profile failure', () => {
		renderAt('/projects/1/board', { ...SIGNED_OUT, token: 'token', profileError: 'Expired.' });
		expect(screen.getByRole('alert').textContent).toBe('Expired.');
	});

	test('shows the page with a token and profile', () => {
		renderAt('/projects/1/board', { ...SIGNED_OUT, token: 'token', actor: ACTOR });
		expect(screen.getByText('board page')).toBeTruthy();
	});
});

describe('SignInPage', () => {
	test('returns a signed-in user to the remembered URL', () => {
		render(
			<SessionContext.Provider value={{ ...SIGNED_OUT, token: 'token', actor: ACTOR }}>
				<MemoryRouter
					initialEntries={[{ pathname: '/signin', state: { from: '/projects/1/board' } }]}
				>
					<Routes>
						<Route path="/signin" element={<SignInPage />} />
						<Route path="/projects/:id/board" element={<p>board page</p>} />
					</Routes>
				</MemoryRouter>
			</SessionContext.Provider>,
		);
		expect(screen.getByText('board page')).toBeTruthy();
	});
});
