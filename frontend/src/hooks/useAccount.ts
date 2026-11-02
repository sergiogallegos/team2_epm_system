import { useCallback, useEffect, useState } from 'react';
import { getAccount, updateAccount } from '../api/account';
import { Account } from '../types/models';
import { useSignedInSession } from './useSession';

export interface AccountState {
	account: Account | null;
	error: string;
	onSave: (changes: { fullName?: string; showEmail?: boolean }) => Promise<void>;
}

/** The signed-in user's own details, which only the account sections of Settings need. */
export function useAccount(): AccountState {
	const { token, onProfileChange } = useSignedInSession();
	const [account, setAccount] = useState<Account | null>(null);
	const [error, setError] = useState('');

	useEffect(() => {
		let isActive = true;
		getAccount(token)
			.then((loaded) => isActive && setAccount(loaded))
			.catch((failure: Error) => isActive && setError(failure.message));

		return () => {
			isActive = false;
		};
	}, [token]);

	const onSave = useCallback(
		async (changes: { fullName?: string; showEmail?: boolean }): Promise<void> => {
			await updateAccount(token, changes);
			setAccount(await getAccount(token));
			await onProfileChange();
		},
		[token, onProfileChange],
	);

	return { account, error, onSave };
}
