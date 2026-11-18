import { act, cleanup, render, screen } from '@testing-library/react';
import { ReactNode } from 'react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { request } from '../services/client';
import { useSession } from './useSession';
import { SessionProvider } from './SessionProvider';

const PROFILE = {
	userId: 'u1',
	email: 'paula@example.com',
	firstName: 'Paula',
	lastName: 'Witherspoon',
	fullName: 'Paula Witherspoon',
	isAdmin: false,
};

let session: ReturnType<typeof useSession>;

function Probe(): ReactNode {
	session = useSession();

	return (
		<p>
			token:{session.token} expired:{String(session.hasExpired)}
		</p>
	);
}

/** The profile loads; every other request is rejected as expired. */
function stubServer(): void {
	vi.stubGlobal(
		'fetch',
		vi.fn((path: string) =>
			Promise.resolve(
				path === '/api/auth/me'
					? new Response(JSON.stringify(PROFILE), { status: 200 })
					: new Response(JSON.stringify({ message: 'Invalid or expired access token.' }), {
							status: 401,
						}),
			),
		),
	);
}

afterEach(() => {
	cleanup();
	vi.unstubAllGlobals();
});

describe('SessionProvider', () => {
	test('a rejected token ends the session and says it expired', async () => {
		stubServer();
		render(
			<SessionProvider>
				<Probe />
			</SessionProvider>,
		);
		act(() => session.onSignIn('t1'));
		await screen.findByText('token:t1 expired:false');

		await act(() => request('/projects', 't1').catch(() => undefined));
		screen.getByText('token: expired:true');

		act(() => session.onSignIn('t2'));
		await screen.findByText('token:t2 expired:false');
	});

	test('a late rejection for an older token leaves the new session alone', async () => {
		stubServer();
		render(
			<SessionProvider>
				<Probe />
			</SessionProvider>,
		);
		act(() => session.onSignIn('t2'));
		await screen.findByText('token:t2 expired:false');

		await act(() => request('/projects', 't1').catch(() => undefined));
		expect(screen.getByText('token:t2 expired:false')).toBeTruthy();
	});
});
