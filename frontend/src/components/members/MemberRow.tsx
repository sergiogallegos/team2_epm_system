import { ReactNode, useState } from 'react';
import { useSignedInSession } from '../../hooks/useSession';
import { ProjectMember } from '../../types/models';
import { AssigneeAvatar } from '../tasks/AssigneeAvatar';
import { ChangeRoleModal } from './ChangeRoleModal';
import { MemberMenu } from './MemberMenu';
import { RemoveMemberModal } from './RemoveMemberModal';
import { RoleBadge } from './RoleBadge';

type OpenDialog = 'role' | 'remove' | null;

function MemberIdentity({ member, isYou }: { member: ProjectMember; isYou: boolean }): ReactNode {
	return (
		<span className="flex min-w-0 items-center gap-2.5 max-md:col-start-1">
			<AssigneeAvatar fullName={member.fullName} />
			<span className="min-w-0">
				<span className="flex items-center gap-1.5">
					<span className="truncate font-medium">{member.fullName}</span>
					{isYou && (
						<span className="rounded-badge border border-primary-border bg-primary-tint px-1.5 text-micro font-semibold text-primary uppercase">
							You
						</span>
					)}
				</span>
				{member.email && (
					<span className="block truncate text-caption text-muted">{member.email}</span>
				)}
			</span>
		</span>
	);
}

interface MemberRowProps {
	projectId: string;
	projectName: string;
	member: ProjectMember;
	openTasks: number;
	canManage: boolean;
	onChange: () => Promise<void>;
}

/** The Owner has no menu: ownership moves by transfer, which is also the only way to remove one. */
export function MemberRow(props: MemberRowProps): ReactNode {
	const { projectId, projectName, member, openTasks, canManage, onChange } = props;
	const { actor } = useSignedInSession();
	const [dialog, setDialog] = useState<OpenDialog>(null);
	const isYou = member.id === actor.userId;
	const dialogProps = { projectId, member, onChange, onClose: () => setDialog(null) };

	return (
		<li className="grid grid-cols-team-members items-center gap-3 border-t border-line-row px-4 py-3 max-md:grid-cols-[minmax(0,1fr)_auto] max-md:gap-y-1.5">
			<MemberIdentity member={member} isYou={isYou} />
			<span className="max-md:col-start-1">
				<RoleBadge role={member.projectRole} />
			</span>
			<span className="text-caption max-md:col-start-1">
				<span className="md:hidden">Open tasks: </span>
				{openTasks}
			</span>
			<span className="flex justify-end max-md:col-start-2 max-md:row-start-1">
				{canManage && member.projectRole !== 'OWNER' && (
					<MemberMenu
						memberName={member.fullName}
						canRemove={!isYou}
						onChangeRole={() => setDialog('role')}
						onRemove={() => setDialog('remove')}
					/>
				)}
			</span>
			{dialog === 'role' && <ChangeRoleModal {...dialogProps} />}
			{dialog === 'remove' && (
				<RemoveMemberModal {...dialogProps} projectName={projectName} openTasks={openTasks} />
			)}
		</li>
	);
}
