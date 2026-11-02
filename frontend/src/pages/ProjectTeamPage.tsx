import { ReactNode, useState } from 'react';
import { AddMemberForm } from '../components/members/AddMemberForm';
import { MemberListCard } from '../components/members/MemberListCard';
import { Card } from '../components/ui/Card';
import { PageContent } from '../components/ui/PageContent';
import { PageTitle } from '../components/ui/PageTitle';
import { SectionTitle } from '../components/ui/SectionTitle';
import { useProjectOutlet } from '../hooks/useProjectOutlet';
import { useProjectPermissions } from '../hooks/useProjectPermissions';
import { useSignedInSession } from '../hooks/useSession';
import { useUsers } from '../hooks/useUsers';
import { ProjectMember } from '../types/models';

/** Interim Team tab: the member tools from the old project page, until invitations arrive. */
export function ProjectTeamPage(): ReactNode {
	const { project, onProjectChange } = useProjectOutlet();
	const { token } = useSignedInSession();
	const { canManage } = useProjectPermissions(project.myRole);
	const [revision, setRevision] = useState(0);
	const members = useUsers<ProjectMember>(`/projects/${project.id}/members`, token, revision);
	const onMembersChange = async (): Promise<void> => {
		setRevision((value) => value + 1);
		await onProjectChange();
	};

	return (
		<PageContent>
			<PageTitle>Team</PageTitle>
			<MemberListCard
				projectId={project.id}
				members={members.users}
				isLoading={members.loading}
				error={members.error}
				canManage={canManage}
				onChange={onMembersChange}
			/>
			{canManage && (
				<Card>
					<SectionTitle>Add a member</SectionTitle>
					<AddMemberForm
						projectId={project.id}
						memberIds={members.users.map((member) => member.id)}
						revision={revision}
						onAdded={onMembersChange}
					/>
				</Card>
			)}
		</PageContent>
	);
}
