import { ReactNode, useState } from 'react';
import { TaskDetailsModal } from '../components/tasks/modal/TaskDetailsModal';
import { TaskListContent } from '../components/tasks/TaskListContent';
import { TaskToolbar } from '../components/tasks/TaskToolbar';
import { useOpenTask } from '../hooks/useOpenTask';
import { useProjectOutlet } from '../hooks/useProjectOutlet';
import { useProjectPermissions } from '../hooks/useProjectPermissions';
import { useProjectTasks } from '../hooks/useProjectTasks';
import { useSignedInSession } from '../hooks/useSession';
import { useTaskListActions } from '../hooks/useTaskListActions';
import { useTaskQuery } from '../hooks/useTaskQuery';
import { useUsers } from '../hooks/useUsers';
import { ProjectMember } from '../types/models';

/** The List tab: searchable, sortable tasks that open in the Task modal. */
export function ProjectListPage(): ReactNode {
	const { project } = useProjectOutlet();
	const { token } = useSignedInSession();
	const { canManage } = useProjectPermissions(project.myRole);
	const query = useTaskQuery();
	const data = useProjectTasks(project.id, token, query.queryString);
	const { users: members } = useUsers<ProjectMember>(`/projects/${project.id}/members`, token);
	const openTask = useOpenTask(data.tasks);
	const [isCreating, setIsCreating] = useState(false);
	const { task } = openTask;

	const { onCreate, onDelete } = useTaskListActions(project.id, token, data, openTask);

	return (
		<div className="flex flex-col gap-4 px-8 py-6 max-md:px-4">
			<TaskToolbar
				{...{ canManage, query, members }}
				openCounts={data.openCounts}
				taskCount={data.tasks.length}
				onNewTask={() => setIsCreating(true)}
			/>
			<TaskListContent
				{...{ project, canManage, query, data, members, isCreating }}
				onToggleCreating={setIsCreating}
				onOpenTask={openTask.onOpen}
				onCreate={onCreate}
			/>
			{task && (
				<TaskDetailsModal
					key={task.id}
					{...{ task, project, members }}
					onPrevious={openTask.onPrevious}
					onNext={openTask.onNext}
					onTaskChange={data.onTaskChange}
					onDelete={() => onDelete(task.id)}
					onClose={openTask.onClose}
				/>
			)}
		</div>
	);
}
