import { useCallback } from 'react';
import { ApiError } from '../api/client';
import { getInvitationPreview } from '../api/invitations';
import { InvitationPreview } from '../types/models';
import { useLoad } from './useLoad';

export type PreviewState =
	| { kind: 'loading' }
	| { kind: 'invalid' }
	| { kind: 'failed'; message: string }
	| { kind: 'ready'; preview: InvitationPreview };

/** A 404 is an invalid link; anything else may be temporary and must not be reported as one. */
export function useInvitationPreview(inviteToken: string): PreviewState {
	const { data, error } = useLoad(
		useCallback(() => getInvitationPreview(inviteToken), [inviteToken]),
	);

	if (error)
		return error instanceof ApiError && error.status === 404
			? { kind: 'invalid' }
			: { kind: 'failed', message: error.message };

	return data ? { kind: 'ready', preview: data } : { kind: 'loading' };
}
