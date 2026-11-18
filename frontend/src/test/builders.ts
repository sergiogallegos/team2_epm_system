import { vi } from 'vitest';
import { Session } from '../context/useSession';
import { Actor, ProjectSummary } from '../types/models';

/*
 * Test data builders. Each returns a valid object with neutral defaults, so a test states only the
 * fields it is about, and a new required field is added here once instead of in every test.
 */

export function buildActor(overrides: Partial<Actor> = {}): Actor {
	return {
		userId: 'me',
		email: 'me@example.com',
		firstName: 'Me',
		lastName: 'Test',
		fullName: 'Me Test',
		isAdmin: false,
		...overrides,
	};
}

/** Signed in as buildActor() with a loaded profile. */
export function buildSession(overrides: Partial<Session> = {}): Session {
	return {
		token: 'token',
		actor: buildActor(),
		profileError: '',
		hasSignedOut: false,
		hasExpired: false,
		onSignIn: vi.fn(),
		onSignOut: vi.fn(),
		onProfileChange: vi.fn(),
		...overrides,
	};
}

/** No token and no profile, as after a refresh. */
export function buildSignedOutSession(overrides: Partial<Session> = {}): Session {
	return buildSession({ token: '', actor: null, ...overrides });
}

/** An Active project the actor belongs to as a Member. */
export function buildProject(overrides: Partial<ProjectSummary> = {}): ProjectSummary {
	return {
		id: 'p1',
		name: 'Bridge',
		description: '',
		dueDate: null,
		status: 'ACTIVE',
		memberCount: 2,
		myRole: 'MEMBER',
		...overrides,
	};
}
