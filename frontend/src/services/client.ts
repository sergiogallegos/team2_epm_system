/** Keeps the HTTP status so callers can tell a refusal from a failure. */
export class ApiError extends Error {
	constructor(
		message: string,
		readonly status: number,
	) {
		super(message);
	}
}

const GENERIC_ERROR = 'The request failed.';

let onExpiredToken: ((token: string) => void) | null = null;

/** SessionProvider registers this, so a token the server rejects signs the user out. */
export function setExpiredTokenHandler(handler: ((token: string) => void) | null): void {
	onExpiredToken = handler;
}

/** A proxy can answer with HTML or plain text, so an unreadable body gets the generic message. */
function getErrorMessage(text: string): string {
	let data: unknown;

	try {
		data = JSON.parse(text);
	} catch {
		return GENERIC_ERROR;
	}

	const message = typeof data === 'object' && data && 'message' in data ? data.message : data;

	if (Array.isArray(message)) return message.join(' ');

	return typeof message === 'string' ? message : GENERIC_ERROR;
}

/** Central HTTP boundary. The token is kept in React memory, never browser storage. */
export async function request<T>(
	path: string,
	token = '',
	method = 'GET',
	body?: unknown,
): Promise<T> {
	const response = await fetch(`/api${path}`, {
		method,
		headers: {
			...(token ? { Authorization: `Bearer ${token}` } : {}),
			...(body ? { 'Content-Type': 'application/json' } : {}),
		},
		...(body ? { body: JSON.stringify(body) } : {}),
	});
	const text = await response.text();

	if (!response.ok) {
		// Tokens last an hour. Sign-in sends no token, so wrong credentials never land here.
		if (response.status === 401 && token) onExpiredToken?.(token);

		throw new ApiError(getErrorMessage(text), response.status);
	}

	return (text ? JSON.parse(text) : undefined) as T;
}

/** Omit empty optional fields; keep an empty description so users can clear it. */
export function formValues(form: HTMLFormElement): Record<string, string> {
	return Object.fromEntries(
		[...new FormData(form).entries()].filter(
			(entry): entry is [string, string] =>
				typeof entry[1] === 'string' && (entry[1] !== '' || entry[0] === 'description'),
		),
	);
}
