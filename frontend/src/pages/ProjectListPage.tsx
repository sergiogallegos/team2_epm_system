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
import { ProjectMember } from '../types/models';

/** The List tab: searchable, sortable tasks that open in the Task modal. */
export function ProjectListPage(): ReactNode {
	const { project, taskStatuses } = useProjectOutlet();
	const { statuses, revision } = taskStatuses;
	const { token } = useSignedInSession();
	const { canManage } = useProjectPermissions(project.myRole, project.status);
	const query = useTaskQuery();
	const data = useProjectTasks(project.id, token, { query: query.queryString, revision });
	const { users: members } = useUsers<ProjectMember>(`/projects/${project.id}/members`, token);
	const openTask = useOpenTask(data.tasks);
	const [isCreating, setIsCreating] = useState(false);
	const actions = useTaskListActions(project.id, token, data, openTask);
	const move = useTaskMove(token, statuses, data);
	// A task cancelled just now stays loaded so its open modal can restore it.
	const visibleTasks = query.isShowingCancelled
		? data.tasks
		: data.tasks.filter((task) => task.status !== 'CANCELLED');

	return (
		<div className="flex flex-col gap-4 px-8 py-6 max-md:px-4">
			<TaskToolbar
				{...{ canManage, query, members }}
				openCounts={data.openCounts}
				onNewTask={() => setIsCreating(true)}
			>
				<TaskListSummary {...query} taskCount={visibleTasks.length} />
			</TaskToolbar>
			<TaskListContent
				{...{ project, canManage, query, data, members, statuses, visibleTasks, isCreating }}
				onToggleCreating={setIsCreating}
				onOpenTask={openTask.onOpen}
				onCreate={actions.onCreate}
			/>
			<OpenTaskModal
				{...{ openTask, actions, project, members, statuses, move }}
				onTaskChange={data.onTaskChange}
			/>
		</div>
	);
}
