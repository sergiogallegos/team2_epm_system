import { useCallback, useEffect, useState } from 'react';
import { listAllInvitations } from '../api/invitations';
import { Invitation } from '../types/models';

export interface InvitationsState {
	invitations: Invitation[];
	error: string;
	onRefresh: () => Promise<void>;
}

/** Only Owners, Managers, and administrators may read invitations, so others skip the request. */
export function useInvitations(
	projectId: string,
	token: string,
	canManage: boolean,
): InvitationsState {
	const [invitations, setInvitations] = useState<Invitation[]>([]);
	const [error, setError] = useState('');

	useEffect(() => {
		if (!canManage) return;

		let isActive = true;
		listAllInvitations(token, projectId)
			.then((loaded) => isActive && setInvitations(loaded))
			.catch((failure: Error) => isActive && setError(failure.message));

		return () => {
			isActive = false;
		};
	}, [projectId, token, canManage]);

	const onRefresh = useCallback(async (): Promise<void> => {
		setInvitations(await listAllInvitations(token, projectId));
		setError('');
	}, [projectId, token]);

	return { invitations: canManage ? invitations : [], error, onRefresh };
}
