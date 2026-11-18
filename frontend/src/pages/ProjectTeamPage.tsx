import { ReactNode, useState } from 'react';
import { Icon } from '../components/common/Icon';
import { TeamHeader } from '../features/team/components/TeamHeader';
import { TeamInvitations } from '../features/team/components/TeamInvitations';
import { TeamMembers } from '../features/team/components/TeamMembers';
import { Button } from '../components/common/Button';
import { EmptyState } from '../components/common/EmptyState';
import { PageContent } from '../components/common/PageContent';
import { useProjectOutlet } from '../hooks/useProjectOutlet';
import { useProjectPermissions } from '../features/projects/hooks/useProjectPermissions';
import { useSignedInSession } from '../context/useSession';
import { useTeam } from '../features/team/hooks/useTeam';

function InviteButton({ onClick }: { onClick: () => void }): ReactNode {
	return (
		<Button size="small" onClick={onClick}>
			<Icon name="user-plus" size={16} />
			Invite user
		</Button>
	);
}

/** The Team tab. Everyone sees the members; only Owners, Managers, and admins change anything. */
export function ProjectTeamPage(): ReactNode {
	const { project, onProjectChange } = useProjectOutlet();
	const { token } = useSignedInSession();
	const { canManage } = useProjectPermissions(project.myRole, project.status);
	const [search, setSearch] = useState('');
	const team = useTeam({ project, token, canManage, onProjectChange });
	const { members, invitations } = team;
	const isAlone = !members.loading && members.users.length === 1 && canManage;
	const inviteButton = <InviteButton onClick={team.onInvite} />;

	return (
		<PageContent>
			<TeamHeader
				projectName={project.name}
				memberCount={members.users.length}
				search={search}
				onSearchChange={setSearch}
				action={canManage && inviteButton}
			/>
			<TeamMembers
				projectId={project.id}
				projectName={project.name}
				members={members}
				counts={team.counts}
				search={search}
				canManage={canManage}
				onChange={team.onMembersChange}
			/>
			{isAlone && invitations.invitations.length === 0 && (
				<EmptyState
					title="You're the only member"
					text="Invite people with a link. They join as a Member or Manager."
				>
					{inviteButton}
				</EmptyState>
			)}
			<TeamInvitations projectId={project.id} team={team} />
		</PageContent>
	);
}
