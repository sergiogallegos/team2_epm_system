import { ReactNode } from 'react';
import { OpenTaskCount, ProjectMember } from '../../../types/models';
import { filterMembers } from '../team';
import { ErrorMessage } from '../../../components/common/ErrorMessage';
import { StatusMessage } from '../../../components/common/StatusMessage';
import { MembersTable } from './MembersTable';

interface TeamMembersProps {
	projectId: string;
	projectName: string;
	members: { users: ProjectMember[]; loading: boolean; error: string };
	counts: OpenTaskCount[];
	search: string;
	canManage: boolean;
	onChange: () => Promise<void>;
}

export function TeamMembers(props: TeamMembersProps): ReactNode {
	const { members, search, ...tableProps } = props;

	if (members.loading) return <StatusMessage>Loading members…</StatusMessage>;
	if (members.error) return <ErrorMessage>{members.error}</ErrorMessage>;

	const visible = filterMembers(members.users, search);

	if (visible.length === 0)
		return <StatusMessage>No members match &quot;{search.trim()}&quot;.</StatusMessage>;

	return <MembersTable {...tableProps} members={visible} />;
}
