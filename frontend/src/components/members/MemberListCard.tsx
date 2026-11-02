import { ReactNode } from 'react';
import { ProjectMember } from '../../types/models';
import { Card } from '../ui/Card';
import { ErrorMessage } from '../ui/ErrorMessage';
import { SectionTitle } from '../ui/SectionTitle';
import { StatusMessage } from '../ui/StatusMessage';
import { MemberRow } from './MemberRow';

interface MemberListCardProps {
	projectId: string;
	members: ProjectMember[];
	isLoading: boolean;
	error: string;
	canManage: boolean;
	onChange: () => Promise<void>;
}

export function MemberListCard(props: MemberListCardProps): ReactNode {
	return (
		<Card>
			<SectionTitle>Members</SectionTitle>
			{props.isLoading && <StatusMessage>Loading members…</StatusMessage>}
			{props.error && <ErrorMessage>{props.error}</ErrorMessage>}
			<ul>
				{props.members.map((member) => (
					<MemberRow
						key={member.id}
						projectId={props.projectId}
						member={member}
						canManage={props.canManage}
						onChange={props.onChange}
					/>
				))}
			</ul>
		</Card>
	);
}
