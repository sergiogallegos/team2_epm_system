import { ReactNode, useState } from 'react';
import { useParams } from 'react-router-dom';
import { acceptInvitation } from '../services/invitations';
import { AuthCard } from '../features/auth/components/AuthCard';
import { InviteJoinForms } from '../features/auth/components/InviteJoinForms';
import { InviteSignedIn } from '../features/auth/components/InviteSignedIn';
import {
	InviteChecking,
	InviteFailed,
	InviteInvalid,
	InviteJoined,
} from '../features/auth/components/InviteStatusCards';
import { InviteSummary } from '../features/auth/components/InviteSummary';
import { useAction } from '../hooks/useAction';
import { useInvitationPreview } from '../features/auth/hooks/useInvitationPreview';
import { useSession } from '../context/useSession';
import { AcceptedInvitation } from '../types/models';

/** Public route. Joining always needs this token and an account with the invited email. */
export function AcceptInvitePage(): ReactNode {
	const { token: inviteToken = '' } = useParams();
	const session = useSession();
	const state = useInvitationPreview(inviteToken);
	const action = useAction();
	const [joined, setJoined] = useState<AcceptedInvitation | null>(null);
	const join = async (accessToken: string): Promise<void> =>
		setJoined(await acceptInvitation(accessToken, inviteToken));

	if (joined) return <InviteJoined joined={joined} />;
	if (state.kind === 'loading') return <InviteChecking />;
	if (state.kind === 'failed') return <InviteFailed message={state.message} />;
	if (state.kind === 'invalid') return <InviteInvalid />;

	const { preview } = state;

	if (!session.token)
		return (
			<InviteJoinForms preview={preview} action={action} join={join} onSignIn={session.onSignIn} />
		);

	return (
		<AuthCard title="Join the project" subtitle="You're signed in.">
			<InviteSummary preview={preview} />
			<InviteSignedIn
				preview={preview}
				actorEmail={session.actor?.email ?? null}
				isBusy={action.busy}
				error={action.error}
				onJoin={() => void action.run(() => join(session.token))}
				onSignOut={session.onSignOut}
			/>
		</AuthCard>
	);
}
