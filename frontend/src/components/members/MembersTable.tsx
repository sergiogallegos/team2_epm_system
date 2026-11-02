import { ReactNode } from 'react';
import { OpenTaskCount, ProjectMember } from '../../types/models';
import { countOpenTasks } from '../../types/team';
import { MemberRow } from './MemberRow';

const HEADER_CLASS = 'text-tiny font-semibold tracking-wider text-ink-secondary uppercase';

interface MembersTableProps {
	projectId: string;
	projectName: string;
	members: ProjectMember[];
	counts: OpenTaskCount[];
	canManage: boolean;
	onChange: () => Promise<void>;
}

export function MembersTable(props: MembersTableProps): ReactNode {
	const { projectId, projectName, members, counts, canManage, onChange } = props;

	return (
		<div className="rounded-card border border-line bg-white">
			<div className="grid grid-cols-team-members gap-3 px-4 py-3 max-md:hidden">
				<span className={HEADER_CLASS}>User</span>
				<span className={HEADER_CLASS}>Project role</span>
				<span className={HEADER_CLASS}>Open tasks</span>
				<span />
			</div>
			<ul>
				{members.map((member) => (
					<MemberRow
						key={member.id}
						projectId={projectId}
						projectName={projectName}
						member={member}
						openTasks={countOpenTasks(counts, member.id)}
						canManage={canManage}
						onChange={onChange}
					/>
				))}
			</ul>
		</div>
	);
}
