import { Actor } from '../types/models';
import { request } from './client';

export interface SignUpValues {
	email: string;
	firstName: string;
	lastName: string;
	password: string;
}

/** Returns the access token for valid credentials. */
export async function signIn(email: string, password: string): Promise<string> {
	const result = await request<{ accessToken: string }>('/auth/login', '', 'POST', {
		email,
		password,
	});

	return result.accessToken;
}

/** Creates an account. Public registration never accepts a role. */
export async function registerUser(values: SignUpValues): Promise<void> {
	await request('/auth/register', '', 'POST', values);
}

export function getProfile(token: string): Promise<Actor> {
	return request<Actor>('/auth/me', token);
}
