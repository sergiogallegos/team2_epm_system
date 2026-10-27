import { useState } from 'react';

interface ActionState {
	busy: boolean;
	message: string;
	error: string;
	run: (action: () => Promise<void>, success?: string) => Promise<void>;
}

/** Every form reports its own pending, success, and failure state. */
export function useAction(): ActionState {
	const [busy, setBusy] = useState(false);
	const [message, setMessage] = useState('');
	const [error, setError] = useState('');

	async function run(action: () => Promise<void>, success = 'Saved.'): Promise<void> {
		setBusy(true);
		setMessage('');
		setError('');

		try {
			await action();
			setMessage(success);
		} catch (failure: unknown) {
			setError(failure instanceof Error ? failure.message : 'Something went wrong.');
		} finally {
			setBusy(false);
		}
	}

	return { busy, message, error, run };
}
