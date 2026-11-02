import { ReactNode, useState } from 'react';
import { useSignedInSession } from '../../hooks/useSession';
import { UNASSIGNED_FILTER } from '../../hooks/useTaskQuery';
import { OpenTaskCount, ProjectMember } from '../../types/models';
import { Icon } from '../layout/Icon';
import { cx } from '../ui/cx';
import { MemberFilterPanel } from './MemberFilterPanel';

interface MemberFilterProps {
	members: ProjectMember[];
	openCounts: OpenTaskCount[];
	selected: string[];
	onToggle: (assignee: string) => void;
	onClear: () => void;
}

function getLabel(selected: string[], members: ProjectMember[], currentUserId: string): string {
	if (selected.length === 0) return 'All team members';

	if (selected.length > 1) return 'Team members';

	if (selected[0] === UNASSIGNED_FILTER) return 'Unassigned';

	const name = members.find((member) => member.id === selected[0])?.fullName ?? 'Team member';

	return selected[0] === currentUserId ? `${name} (you)` : name;
}

export function MemberFilter(props: MemberFilterProps): ReactNode {
	const { selected } = props;
	const { actor } = useSignedInSession();
	const [isOpen, setIsOpen] = useState(false);

	return (
		<div className="relative">
			<button
				aria-expanded={isOpen}
				className={cx(
					'flex items-center gap-2 rounded-control border py-1.5 pr-2.5 pl-3 whitespace-nowrap',
					selected.length ? 'border-primary-border bg-primary-tint' : 'border-line-strong bg-white',
				)}
				onClick={() => setIsOpen(!isOpen)}
			>
				<Icon name="users" size={16} />
				<span className="font-medium">{getLabel(selected, props.members, actor.userId)}</span>
				{selected.length > 0 && (
					<span className="rounded-full bg-primary px-1.75 text-tiny font-bold text-white">
						{selected.length}
					</span>
				)}
				<Icon name="chevron-down" size={14} />
			</button>
			{isOpen && (
				<>
					<div className="fixed inset-0 z-20" onClick={() => setIsOpen(false)} />
					<MemberFilterPanel {...props} currentUserId={actor.userId} />
				</>
			)}
		</div>
	);
}
