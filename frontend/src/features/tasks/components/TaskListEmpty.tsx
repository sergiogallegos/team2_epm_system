import { ReactNode } from 'react';
import { Button } from '../../../components/common/Button';
import { EmptyState } from '../../../components/common/EmptyState';

interface TaskListEmptyProps {
	projectName: string;
	search: string;
	hasFilters: boolean;
	canEditTasks: boolean;
	onNewTask: () => void;
	onClearFilters: () => void;
}

/** A project with no tasks and a search with no matches need different next steps. */
export function TaskListEmpty(props: TaskListEmptyProps): ReactNode {
	if (props.hasFilters)
		return (
			<EmptyState
				title={
					props.search.trim() ? `No tasks match “${props.search.trim()}”` : 'No matching tasks'
				}
				text="Try another word or clear the filters."
			>
				<Button variant="secondary" onClick={props.onClearFilters}>
					Clear search and filters
				</Button>
			</EmptyState>
		);

	return (
		<EmptyState
			title="No tasks yet"
			text={
				props.canEditTasks
					? `Add the first task for ${props.projectName}. You can set dates, assignee and priority after.`
					: `${props.projectName} has no tasks yet.`
			}
		>
			{props.canEditTasks && <Button onClick={props.onNewTask}>+ New task</Button>}
		</EmptyState>
	);
}
