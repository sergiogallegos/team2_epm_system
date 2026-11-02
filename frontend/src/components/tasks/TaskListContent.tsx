import { ReactNode } from 'react';
import { ProjectTasks } from '../../hooks/useProjectTasks';
import { TaskQuery } from '../../hooks/useTaskQuery';
import { ProjectMember, ProjectSummary } from '../../types/models';
import { ErrorMessage } from '../ui/ErrorMessage';
import { StatusMessage } from '../ui/StatusMessage';
import { TaskListEmpty } from './TaskListEmpty';
import { TaskTable } from './TaskTable';

interface TaskListContentProps {
	project: ProjectSummary;
	canManage: boolean;
	query: TaskQuery;
	data: ProjectTasks;
	members: ProjectMember[];
	isCreating: boolean;
	onToggleCreating: (isCreating: boolean) => void;
	onOpenTask: (taskId: string) => void;
	onCreate: (title: string) => Promise<void>;
}

/** The loading, error, empty, and populated states of the List tab. */
export function TaskListContent(props: TaskListContentProps): ReactNode {
	const { project, query, data, isCreating, onToggleCreating } = props;

	if (data.isLoading) return <StatusMessage>Loading tasks…</StatusMessage>;

	if (data.error) return <ErrorMessage>{data.error}</ErrorMessage>;

	if (data.tasks.length === 0 && !isCreating)
		return (
			<TaskListEmpty
				projectName={project.name}
				search={query.search}
				hasFilters={query.hasFilters}
				canManage={props.canManage}
				onNewTask={() => onToggleCreating(true)}
				onClearFilters={query.onClearFilters}
			/>
		);

	return (
		<TaskTable
			tasks={data.tasks}
			members={props.members}
			projectRole={project.myRole}
			sort={query.sort}
			isCreating={isCreating}
			onSort={query.onSort}
			onOpenTask={props.onOpenTask}
			onTaskChange={data.onTaskChange}
			onToggleCreating={onToggleCreating}
			onCreate={props.onCreate}
		/>
	);
}
