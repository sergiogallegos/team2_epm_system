import { useCallback } from 'react';
import { listAllInvitations } from '../../../services/invitations';
import { Invitation } from '../../../types/models';
import { useLoad } from '../../../hooks/useLoad';

const NO_INVITATIONS: Invitation[] = [];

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
	const load = useCallback(() => listAllInvitations(token, projectId), [token, projectId]);
	const { data, error, reload } = useLoad(canManage ? load : null);

	return {
		invitations: canManage ? (data ?? NO_INVITATIONS) : NO_INVITATIONS,
		error: error?.message ?? '',
		onRefresh: reload,
	};
}
