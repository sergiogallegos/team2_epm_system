import { ReactNode } from 'react';
import { DashboardView } from '../features/dashboard/components/DashboardView';
import { OpenTaskModal } from '../features/tasks/components/OpenTaskModal';
import { StatusMessage } from '../components/common/StatusMessage';
import { useOpenTask } from '../features/tasks/hooks/useOpenTask';
import { useProjectOutlet } from '../hooks/useProjectOutlet';
import { useProjectTasks } from '../features/tasks/hooks/useProjectTasks';
import { useSignedInSession } from '../context/useSession';
import { useTaskListActions } from '../features/tasks/hooks/useTaskListActions';
import { useTaskMove } from '../features/tasks/hooks/useTaskMove';
import { useUsers } from '../hooks/useUsers';
import { ProjectMember } from '../types/models';
import { PagePadding } from '../components/common/PagePadding';

/** The Dashboard tab. Metrics come from the layout, which already loads them for the bottom bar. */
export function ProjectDashboardPage(): ReactNode {
	const { project, taskStatuses, metrics } = useProjectOutlet();
	const { statuses, revision } = taskStatuses;
	const { token } = useSignedInSession();
	const data = useProjectTasks(project.id, token, { query: '', revision });
	const { users: members } = useUsers<ProjectMember>(`/projects/${project.id}/members`, token);
	const openTask = useOpenTask(data.tasks);
	const actions = useTaskListActions(project.id, token, data, { openTask });
	const move = useTaskMove(token, statuses, data);

	return (
		<PagePadding>
			{metrics ? (
				<DashboardView projectName={project.name} metrics={metrics} onOpenTask={openTask.onOpen} />
			) : (
				<StatusMessage>Loading dashboard…</StatusMessage>
			)}
			<OpenTaskModal {...data} {...{ openTask, actions, project, members, statuses, move }} />
		</PagePadding>
	);
}
