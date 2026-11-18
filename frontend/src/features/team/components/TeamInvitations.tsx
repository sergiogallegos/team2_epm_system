import { ReactNode } from 'react';
import { Team } from '../hooks/useTeam';
import { ErrorMessage } from '../../../components/common/ErrorMessage';
import { InvitationsTable } from './InvitationsTable';
import { InviteLinkModal } from './InviteLinkModal';
import { InviteUserModal } from './InviteUserModal';

interface TeamInvitationsProps {
	projectId: string;
	team: Team;
}

/** The Invitations table and the dialogs that create links. */
export function TeamInvitations({ projectId, team }: TeamInvitationsProps): ReactNode {
	const { invitations, error, onRefresh } = team.invitations;

	return (
		<>
			{error && <ErrorMessage>{error}</ErrorMessage>}
			{invitations.length > 0 && (
				<InvitationsTable
					projectId={projectId}
					invitations={invitations}
					onIssued={team.onIssued}
					onChange={onRefresh}
				/>
			)}
			{team.isInviting && (
				<InviteUserModal
					projectId={projectId}
					onIssued={team.onIssued}
					onClose={team.onCloseInvite}
				/>
			)}
			{team.issued && <InviteLinkModal invitation={team.issued} onClose={team.onCloseLink} />}
		</>
	);
}
