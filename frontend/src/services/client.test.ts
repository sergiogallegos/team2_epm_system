import { afterEach, describe, expect, test, vi } from 'vitest';
import { ApiError, request, setExpiredTokenHandler } from './client';

function reply(status: number, body: string): void {
	vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(body || null, { status })));
}

afterEach(() => {
	vi.unstubAllGlobals();
	setExpiredTokenHandler(null);
});

describe('request errors', () => {
	test('uses the server message, joining a list of them', async () => {
		reply(400, JSON.stringify({ message: ['Title is required.', 'Due is invalid.'] }));
		await expect(request('/tasks')).rejects.toThrow('Title is required. Due is invalid.');
	});

	test('a body that is not JSON gets the generic message', async () => {
		reply(502, '<html>Bad Gateway</html>');
		const failure = await request('/tasks').catch((error: unknown) => error);
		expect(failure).toBeInstanceOf(ApiError);
		expect(failure).toMatchObject({ message: 'The request failed.', status: 502 });
	});

	test('an empty body gets the generic message', async () => {
		reply(500, '');
		await expect(request('/tasks')).rejects.toThrow('The request failed.');
	});
});

describe('an expired token', () => {
	test('a 401 for a request with a token reports that token', async () => {
		const onExpired = vi.fn();
		setExpiredTokenHandler(onExpired);
		reply(401, JSON.stringify({ message: 'Invalid or expired access token.' }));
		await expect(request('/projects', 'old-token')).rejects.toThrow('expired');
		expect(onExpired).toHaveBeenCalledWith('old-token');
	});

	test('a 401 without a token, such as wrong sign-in details, is not an expiry', async () => {
		const onExpired = vi.fn();
		setExpiredTokenHandler(onExpired);
		reply(401, JSON.stringify({ message: 'Invalid email or password.' }));
		await expect(request('/auth/login', '', 'POST', {})).rejects.toThrow('Invalid email');
		expect(onExpired).not.toHaveBeenCalled();
	});

	test('a 403 is a refusal, not an expiry', async () => {
		const onExpired = vi.fn();
		setExpiredTokenHandler(onExpired);
		reply(403, JSON.stringify({ message: 'Only the Owner can do this.' }));
		await expect(request('/projects/1', 'token', 'DELETE')).rejects.toThrow('Owner');
		expect(onExpired).not.toHaveBeenCalled();
	});
});
