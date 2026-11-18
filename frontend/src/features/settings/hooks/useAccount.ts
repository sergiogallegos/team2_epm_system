import { useCallback } from 'react';
import { AccountChanges, getAccount, updateAccount } from '../../../services/account';
import { Account } from '../../../types/models';
import { useLoad } from '../../../hooks/useLoad';
import { useSignedInSession } from '../../../context/useSession';

export interface AccountState {
	account: Account | null;
	error: string;
	onSave: (changes: AccountChanges) => Promise<void>;
}

/** The signed-in user's own details, which only the account sections of Settings need. */
export function useAccount(): AccountState {
	const { token, onProfileChange } = useSignedInSession();
	const { data, error, reload } = useLoad(useCallback(() => getAccount(token), [token]));

	const onSave = useCallback(
		async (changes: AccountChanges): Promise<void> => {
			await updateAccount(token, changes);
			await reload();
			await onProfileChange();
		},
		[token, reload, onProfileChange],
	);

	return { account: data ?? null, error: error?.message ?? '', onSave };
}
