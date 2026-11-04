import { ReactNode, useState } from 'react';
import { OpenTaskModal } from '../components/tasks/OpenTaskModal';
import { TaskListContent } from '../components/tasks/TaskListContent';
import { TaskListSummary } from '../components/tasks/TaskListSummary';
import { TaskToolbar } from '../components/tasks/TaskToolbar';
import { useOpenTask } from '../hooks/useOpenTask';
import { useProjectOutlet } from '../hooks/useProjectOutlet';
import { useProjectPermissions } from '../hooks/useProjectPermissions';
import { useProjectTasks } from '../hooks/useProjectTasks';
import { useSignedInSession } from '../hooks/useSession';
import { useTaskListActions } from '../hooks/useTaskListActions';
import { useTaskMove } from '../hooks/useTaskMove';
import { useTaskQuery } from '../hooks/useTaskQuery';
import { useUsers } from '../hooks/useUsers';
import { ProjectMember, Task } from '../types/models';
import { PagePadding } from '../components/ui/PagePadding';

/** A task cancelled just now stays loaded so its open modal can restore it. */
function getVisibleTasks(tasks: Task[], isShowingCancelled: boolean): Task[] {
	return isShowingCancelled ? tasks : tasks.filter((task) => task.status !== 'CANCELLED');
}

/** The List tab: searchable, sortable tasks that open in the Task modal. */
export function ProjectListPage(): ReactNode {
	const { project, taskStatuses } = useProjectOutlet();
	const { statuses, revision } = taskStatuses;
	const { token } = useSignedInSession();
	const { canEditTasks } = useProjectPermissions(project.myRole, project.status);
	const query = useTaskQuery({ isShowingCancelled: true });
	const { queryString, isShowingCancelled: includeCancelled, assignees } = query;
	const data = useProjectTasks(project.id, token, {
		query: queryString,
		revision,
		includeCancelled,
	});
	const { users: members } = useUsers<ProjectMember>(`/projects/${project.id}/members`, token);
	const openTask = useOpenTask(data.tasks);
	const [isCreating, setIsCreating] = useState(false);
	const actions = useTaskListActions(project.id, token, data, { openTask, assignees });
	const move = useTaskMove(token, statuses, data);
	const visibleTasks = getVisibleTasks(data.tasks, query.isShowingCancelled);

	return (
		<PagePadding className="flex h-full min-h-0 flex-col gap-4">
			<TaskToolbar
				{...{ canEditTasks, query, members }}
				taskCounts={data.taskCounts}
				onNewTask={() => setIsCreating(true)}
			>
				<TaskListSummary {...query} />
			</TaskToolbar>
			<TaskListContent
				{...{ project, canEditTasks, query, data, members, statuses, visibleTasks, isCreating }}
				onToggleCreating={setIsCreating}
				onOpenTask={openTask.onOpen}
				onCreate={actions.onCreate}
			/>
			<OpenTaskModal
				{...{ openTask, actions, project, members, statuses, move }}
				onTaskChange={data.onTaskChange}
			/>
		</PagePadding>
	);
}
