import { ReactNode } from 'react';
import { updateProjectMemberRole } from '../../api/projects';
import { useAction } from '../../hooks/useAction';
import { useSignedInSession } from '../../hooks/useSession';
import { ProjectMember, ProjectRole } from '../../types/models';
import { ErrorMessage } from '../ui/ErrorMessage';
import { UserAvatar } from '../ui/UserAvatar';
import { MemberRoleSelect } from './MemberRoleSelect';
import { RoleBadge } from './RoleBadge';

interface MemberRowProps {
	projectId: string;
	member: ProjectMember;
	canManage: boolean;
	onChange: () => Promise<void>;
}

/** The Owner has no role picker: ownership changes only through transfer. */
export function MemberRow({ projectId, member, canManage, onChange }: MemberRowProps): ReactNode {
	const { token } = useSignedInSession();
	const action = useAction();

	function changeRole(role: ProjectRole): void {
		void action.run(async () => {
			await updateProjectMemberRole(token, projectId, member.id, role);
			await onChange();
		});
	}

	return (
		<li className="border-t border-line py-2.5">
			<div className="flex flex-wrap items-center gap-2.5">
				<UserAvatar fullName={member.fullName} />
				<span className="flex min-w-0 flex-1 flex-col">
					<span className="truncate font-medium">{member.fullName}</span>
					<span className="truncate text-xs text-muted">{member.email}</span>
				</span>
				{canManage && member.projectRole !== 'OWNER' ? (
					<MemberRoleSelect
						memberName={member.fullName}
						role={member.projectRole}
						isDisabled={action.busy}
						onChange={changeRole}
					/>
				) : (
					<RoleBadge role={member.projectRole} />
				)}
			</div>
			{action.error && <ErrorMessage>{action.error}</ErrorMessage>}
		</li>
	);
}
