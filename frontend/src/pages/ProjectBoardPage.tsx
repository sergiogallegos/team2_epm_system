import { ReactNode, useState } from 'react';
import { BoardColumns } from '../components/board/BoardColumns';
import { BoardHint } from '../components/board/BoardHint';
import { OpenTaskModal } from '../components/tasks/OpenTaskModal';
import { TaskToolbar } from '../components/tasks/TaskToolbar';
import { ErrorMessage } from '../components/ui/ErrorMessage';
import { StatusMessage } from '../components/ui/StatusMessage';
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

/** The Board tab. Shares its data, toolbar, and Task modal with the List tab. */
export function ProjectBoardPage(): ReactNode {
	const { project, taskStatuses } = useProjectOutlet();
	const { statuses, revision } = taskStatuses;
	const { token } = useSignedInSession();
	const { canManage, canEditTaskStatus } = useProjectPermissions(project.myRole, project.status);
	const query = useTaskQuery();
	const data = useProjectTasks(project.id, token, { query: query.queryString, revision });
	const { users: members } = useUsers<ProjectMember>(`/projects/${project.id}/members`, token);
	const openTask = useOpenTask(data.tasks);
	const actions = useTaskListActions(project.id, token, data, openTask);
	const move = useTaskMove(token, statuses, data);
	const [creatingIn, setCreatingIn] = useState<string | null>(null);
	const defaultStatus = statuses.find((status) => status.isDefault);

	return (
		<div className="flex h-full min-h-105 flex-col gap-4 px-8 py-6 max-md:px-4 max-md:py-4">
			<TaskToolbar
				{...{ canManage, query, members }}
				openCounts={data.openCounts}
				onNewTask={() => setCreatingIn(defaultStatus?.id ?? null)}
			>
				<BoardHint />
			</TaskToolbar>
			{data.isLoading && <StatusMessage>Loading tasks…</StatusMessage>}
			{data.error && <ErrorMessage>{data.error}</ErrorMessage>}
			{!data.isLoading && !data.error && (
				<BoardColumns
					{...{ statuses, members, canManage, move, creatingIn }}
					tasks={data.tasks}
					canMove={(task) => canEditTaskStatus(task.assigneeId)}
					onCreatingIn={setCreatingIn}
					onCreate={actions.onCreate}
					onOpenTask={openTask.onOpen}
				/>
			)}
			<OpenTaskModal {...data} {...{ openTask, actions, project, members, statuses, move }} />
		</div>
	);
}
