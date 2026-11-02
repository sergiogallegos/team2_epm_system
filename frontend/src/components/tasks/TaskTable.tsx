import { useProjectOutlet } from '../../hooks/useProjectOutlet';
import { ReactNode } from 'react';
import { getProjectPermissions } from '../../hooks/useProjectPermissions';
import { useSignedInSession } from '../../hooks/useSession';
import { TaskSort, TaskSortField } from '../../hooks/useTaskQuery';
import { ProjectMember, ProjectRole, Task, TaskStatusDefinition } from '../../types/models';
import { getLocalToday } from '../../types/workingDays';
import { CreateTaskButton } from './CreateTaskButton';
import { InlineCreateTask } from './InlineCreateTask';
import { TaskRow } from './TaskRow';
import { TaskTableHeader } from './TaskTableHeader';

interface TaskTableProps {
	tasks: Task[];
	members: ProjectMember[];
	statuses: TaskStatusDefinition[];
	projectRole: ProjectRole | null;
	sort: TaskSort;
	isCreating: boolean;
	onSort: (field: TaskSortField) => void;
	onOpenTask: (taskId: string) => void;
	onTaskChange: (task: Task) => void;
	onToggleCreating: (isCreating: boolean) => void;
	onCreate: (title: string) => Promise<void>;
}

export function TaskTable(props: TaskTableProps): ReactNode {
	const { tasks, members, isCreating, onToggleCreating } = props;
	const { actor } = useSignedInSession();
	const { project } = useProjectOutlet();
	const { canManage, canEditTaskStatus } = getProjectPermissions(
		actor,
		project.myRole,
		project.status,
	);
	const today = getLocalToday();

	return (
		<div className="overflow-x-auto rounded-input border border-line">
			<div className="min-w-212 max-md:min-w-0">
				<TaskTableHeader sort={props.sort} onSort={props.onSort} />
				{tasks.map((task) => (
					<TaskRow
						key={task.id}
						task={task}
						assignee={members.find((member) => member.id === task.assigneeId)}
						statuses={props.statuses}
						canEditStatus={canEditTaskStatus(task.assigneeId)}
						barColor={project.progressColor ?? null}
						isOverdue={Boolean(
							task.dueDate && task.dueDate < today && !['DONE', 'CANCELLED'].includes(task.status),
						)}
						onOpen={() => props.onOpenTask(task.id)}
						onTaskChange={props.onTaskChange}
					/>
				))}
				{canManage && !isCreating && <CreateTaskButton onClick={() => onToggleCreating(true)} />}
				{canManage && isCreating && (
					<InlineCreateTask onClose={() => onToggleCreating(false)} onCreate={props.onCreate} />
				)}
			</div>
		</div>
	);
}
