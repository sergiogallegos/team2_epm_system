import { useEffect, useState } from 'react';
import { ApiError } from '../api/client';
import { getInvitationPreview } from '../api/invitations';
import { InvitationPreview } from '../types/models';

export type PreviewState =
	| { kind: 'loading' }
	| { kind: 'invalid' }
	| { kind: 'failed'; message: string }
	| { kind: 'ready'; preview: InvitationPreview };

/** A 404 is an invalid link; anything else may be temporary and must not be reported as one. */
export function useInvitationPreview(inviteToken: string): PreviewState {
	const [state, setState] = useState<PreviewState>({ kind: 'loading' });

	useEffect(() => {
		let isActive = true;
		getInvitationPreview(inviteToken)
			.then((preview) => isActive && setState({ kind: 'ready', preview }))
			.catch((failure: Error) => {
				if (!isActive) return;

				setState(
					failure instanceof ApiError && failure.status === 404
						? { kind: 'invalid' }
						: { kind: 'failed', message: failure.message },
				);
			});

		return () => {
			isActive = false;
		};
	}, [inviteToken]);

	return state;
}
