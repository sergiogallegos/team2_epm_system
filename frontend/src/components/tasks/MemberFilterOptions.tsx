import { ReactNode } from 'react';
import { UNASSIGNED_FILTER } from '../../hooks/useTaskQuery';
import { OpenTaskCount, ProjectMember } from '../../types/models';
import { MemberFilterOption } from './MemberFilterOption';

interface MemberFilterOptionsProps {
	matches: ProjectMember[];
	showsUnassigned: boolean;
	taskCounts: OpenTaskCount[];
	selected: string[];
	currentUserId: string;
	onToggle: (assignee: string) => void;
}

export function MemberFilterOptions(props: MemberFilterOptionsProps): ReactNode {
	const { selected, onToggle } = props;
	const countFor = (assigneeId: string | null): number =>
		props.taskCounts.find((row) => row.assigneeId === assigneeId)?.count ?? 0;

	return (
		<>
			{props.showsUnassigned && (
				<MemberFilterOption
					fullName={null}
					isSelected={selected.includes(UNASSIGNED_FILTER)}
					isYou={false}
					count={countFor(null)}
					onToggle={() => onToggle(UNASSIGNED_FILTER)}
				/>
			)}
			{props.matches.map((member) => (
				<MemberFilterOption
					key={member.id}
					fullName={member.fullName}
					isSelected={selected.includes(member.id)}
					isYou={member.id === props.currentUserId}
					count={countFor(member.id)}
					onToggle={() => onToggle(member.id)}
				/>
			))}
		</>
	);
}
