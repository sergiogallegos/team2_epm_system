import { ReactNode } from 'react';
import { useMenu } from '../../../hooks/useMenu';
import { useSignedInSession } from '../../../context/useSession';
import { UNASSIGNED_FILTER } from '../hooks/useTaskQuery';
import { OpenTaskCount, ProjectMember } from '../../../types/models';
import { Icon } from '../../../components/common/Icon';
import { Popover } from '../../../components/common/Popover';
import { cx } from '../../../utils/cx';
import { MemberFilterPanel } from './MemberFilterPanel';

interface MemberFilterProps {
	members: ProjectMember[];
	taskCounts: OpenTaskCount[];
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
	const menu = useMenu();

	return (
		<div className="relative" onKeyDown={menu.onKeyDown}>
			<button
				ref={menu.triggerRef}
				aria-expanded={menu.isOpen}
				className={cx(
					'flex items-center gap-2 rounded-control border py-1.5 pr-2.5 pl-3 whitespace-nowrap',
					selected.length ? 'border-primary-border bg-primary-tint' : 'border-line-strong bg-card',
				)}
				onClick={menu.onToggle}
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
			{menu.isOpen && (
				<Popover
					menu={menu}
					className="absolute top-full left-0 mt-1.5 flex w-75 flex-col overflow-hidden rounded-button border border-line bg-card shadow-menu"
				>
					<MemberFilterPanel {...props} currentUserId={actor.userId} />
				</Popover>
			)}
		</div>
	);
}
