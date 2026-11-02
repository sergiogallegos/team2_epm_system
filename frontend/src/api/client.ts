/** Keeps the HTTP status so callers can tell a refusal from a failure. */
export class ApiError extends Error {
	constructor(
		message: string,
		readonly status: number,
	) {
		super(message);
	}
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
	const data: unknown = text ? JSON.parse(text) : undefined;

	if (!response.ok) {
		const message = typeof data === 'object' && data && 'message' in data ? data.message : data;
		throw new ApiError(
			Array.isArray(message)
				? message.join(' ')
				: typeof message === 'string'
					? message
					: 'The request failed.',
			response.status,
		);
	}

	return data as T;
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
