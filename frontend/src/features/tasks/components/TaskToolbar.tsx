import { ReactNode } from 'react';
import { TaskQuery } from '../hooks/useTaskQuery';
import { OpenTaskCount, ProjectMember } from '../../../types/models';
import { Icon } from '../../../components/common/Icon';
import { Button } from '../../../components/common/Button';
import { MemberFilter } from './MemberFilter';

interface TaskToolbarProps {
	canEditTasks: boolean;
	query: TaskQuery;
	members: ProjectMember[];
	taskCounts: OpenTaskCount[];
	children: ReactNode;
	onNewTask: () => void;
}

/** Shared by List and Board; each tab supplies what sits on the right. */
export function TaskToolbar(props: TaskToolbarProps): ReactNode {
	const { query } = props;

	return (
		<div className="flex flex-wrap items-center justify-between gap-4">
			<div className="flex flex-wrap items-center gap-2.5">
				{props.canEditTasks && (
					<Button size="small" onClick={props.onNewTask}>
						<Icon name="plus" size={16} />
						New task
					</Button>
				)}
				<label className="flex w-50 items-center gap-2 rounded-control border border-line-strong px-3 py-1.75 text-subtle">
					<Icon name="search" size={16} />
					<input
						aria-label="Search tasks"
						className="min-w-0 flex-1 text-ink outline-none"
						placeholder="Search tasks…"
						value={query.search}
						onChange={(event) => query.onSearch(event.target.value)}
					/>
				</label>
				<MemberFilter
					members={props.members}
					taskCounts={props.taskCounts}
					selected={query.assignees}
					onToggle={query.onToggleAssignee}
					onClear={query.onClearAssignees}
				/>
			</div>
			{props.children}
		</div>
	);
}
