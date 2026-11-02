import { ReactNode, useState } from 'react';
import { OpenTaskCount, ProjectMember } from '../../types/models';
import { MemberFilterFooter } from './MemberFilterFooter';
import { MemberFilterOptions } from './MemberFilterOptions';

interface MemberFilterPanelProps {
	members: ProjectMember[];
	openCounts: OpenTaskCount[];
	selected: string[];
	currentUserId: string;
	onToggle: (assignee: string) => void;
	onClear: () => void;
}

/** Searches by name. Unassigned is listed first and matches the search like anyone else. */
export function MemberFilterPanel(props: MemberFilterPanelProps): ReactNode {
	const { members } = props;
	const [search, setSearch] = useState('');
	const query = search.trim().toLowerCase();
	const matches = members.filter((member) => member.fullName.toLowerCase().includes(query));
	const showsUnassigned = 'unassigned'.includes(query);

	return (
		<div className="absolute top-full left-0 z-21 mt-1.5 flex w-75 flex-col overflow-hidden rounded-button border border-line bg-white shadow-menu">
			<div className="px-2.5 pt-2.5 pb-1.5">
				<input
					autoFocus
					aria-label="Search team members"
					className="w-full rounded-control border-[1.5px] border-primary px-2.5 py-1.5"
					placeholder="Search team members…"
					value={search}
					onChange={(event) => setSearch(event.target.value)}
				/>
			</div>
			<div className="flex max-h-66 flex-col overflow-auto px-1.5 pt-0.5 pb-1.5">
				<MemberFilterOptions {...props} matches={matches} showsUnassigned={showsUnassigned} />
				{!showsUnassigned && matches.length === 0 && (
					<p className="px-2 py-4 text-center text-caption text-subtle">
						No team members match “{search}”
					</p>
				)}
			</div>
			<MemberFilterFooter
				selectedCount={props.selected.length}
				memberCount={members.length}
				onClear={props.onClear}
			/>
		</div>
	);
}
