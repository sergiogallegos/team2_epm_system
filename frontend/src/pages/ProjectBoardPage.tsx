import { ReactNode, useState } from 'react';
import { BoardColumns } from '../features/board/components/BoardColumns';
import { BoardHint } from '../features/board/components/BoardHint';
import { OpenTaskModal } from '../features/tasks/components/OpenTaskModal';
import { TaskToolbar } from '../features/tasks/components/TaskToolbar';
import { ErrorMessage } from '../components/common/ErrorMessage';
import { StatusMessage } from '../components/common/StatusMessage';
import { useOpenTask } from '../features/tasks/hooks/useOpenTask';
import { useProjectOutlet } from '../hooks/useProjectOutlet';
import { useProjectPermissions } from '../features/projects/hooks/useProjectPermissions';
import { useProjectTasks } from '../features/tasks/hooks/useProjectTasks';
import { useSignedInSession } from '../context/useSession';
import { useTaskListActions } from '../features/tasks/hooks/useTaskListActions';
import { useTaskMove } from '../features/tasks/hooks/useTaskMove';
import { useTaskQuery } from '../features/tasks/hooks/useTaskQuery';
import { useUsers } from '../hooks/useUsers';
import { ProjectMember } from '../types/models';
import { PagePadding } from '../components/common/PagePadding';

/** The Board tab. Shares its data, toolbar, and Task modal with the List tab. */
export function ProjectBoardPage(): ReactNode {
	const { project, taskStatuses } = useProjectOutlet();
	const { statuses, revision } = taskStatuses;
	const { token } = useSignedInSession();
	const { canEditTasks } = useProjectPermissions(project.myRole, project.status);
	const query = useTaskQuery();
	const data = useProjectTasks(project.id, token, { query: query.queryString, revision });
	const { users: members } = useUsers<ProjectMember>(`/projects/${project.id}/members`, token);
	const openTask = useOpenTask(data.tasks);
	const actions = useTaskListActions(project.id, token, data, { openTask, ...query });
	const move = useTaskMove(token, statuses, data);
	const [creatingIn, setCreatingIn] = useState<string | null>(null);
	const defaultStatus = statuses.find((status) => status.isDefault);

	return (
		<PagePadding className="flex h-full min-h-105 flex-col gap-4">
			<TaskToolbar
				{...{ canEditTasks, query, members }}
				taskCounts={data.taskCounts}
				onNewTask={() => setCreatingIn(defaultStatus?.id ?? null)}
			>
				<BoardHint />
			</TaskToolbar>
			{data.isLoading && <StatusMessage>Loading tasks…</StatusMessage>}
			{data.error && <ErrorMessage>{data.error}</ErrorMessage>}
			{!data.isLoading && !data.error && (
				<BoardColumns
					{...{ statuses, members, canEditTasks, move, creatingIn }}
					tasks={data.tasks}
					canMove={() => canEditTasks}
					onCreatingIn={setCreatingIn}
					onCreate={actions.onCreate}
					onOpenTask={openTask.onOpen}
				/>
			)}
			<OpenTaskModal {...data} {...{ openTask, actions, project, members, statuses, move }} />
		</PagePadding>
	);
}
