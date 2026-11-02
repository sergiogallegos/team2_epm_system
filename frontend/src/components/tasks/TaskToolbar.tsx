import { ReactNode } from 'react';
import { TaskQuery } from '../../hooks/useTaskQuery';
import { OpenTaskCount, ProjectMember } from '../../types/models';
import { Icon } from '../layout/Icon';
import { Button } from '../ui/Button';
import { MemberFilter } from './MemberFilter';
import { TaskListSummary } from './TaskListSummary';

interface TaskToolbarProps {
	canManage: boolean;
	query: TaskQuery;
	members: ProjectMember[];
	openCounts: OpenTaskCount[];
	taskCount: number;
	onNewTask: () => void;
}

export function TaskToolbar(props: TaskToolbarProps): ReactNode {
	const { query } = props;

	return (
		<div className="flex flex-wrap items-center justify-between gap-4">
			<div className="flex flex-wrap items-center gap-2.5">
				{props.canManage && (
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
					openCounts={props.openCounts}
					selected={query.assignees}
					onToggle={query.onToggleAssignee}
					onClear={query.onClearAssignees}
				/>
			</div>
			<TaskListSummary
				isShowingCancelled={query.isShowingCancelled}
				taskCount={props.taskCount}
				onToggleCancelled={query.onToggleCancelled}
			/>
		</div>
	);
}
