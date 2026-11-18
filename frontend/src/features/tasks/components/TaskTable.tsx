import { useShellActions } from '../../../context/useShellActions';
import { useProjectOutlet } from '../../../hooks/useProjectOutlet';
import { ReactNode } from 'react';
import { getProjectPermissions } from '../../projects/hooks/useProjectPermissions';
import { useSignedInSession } from '../../../context/useSession';
import { TaskSort, TaskSortField } from '../hooks/useTaskQuery';
import { ProjectMember, ProjectRole, Task, TaskStatusDefinition } from '../../../types/models';
import { getLocalToday } from '../../../utils/workingDays';
import { CreateTaskButton } from './CreateTaskButton';
import { InlineCreateTask } from './InlineCreateTask';
import { TaskRow } from './TaskRow';
import { TaskTableHeader } from './TaskTableHeader';
import { countOf } from '../../../utils/display';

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

function isOverdue(task: Task, today: string): boolean {
	return Boolean(
		task.dueDate && task.dueDate < today && !['DONE', 'CANCELLED'].includes(task.status),
	);
}

interface TaskTableFooterProps {
	taskCount: number;
	canCreate: boolean;
	isCreating: boolean;
	onToggleCreating: (isCreating: boolean) => void;
	onCreate: (title: string) => Promise<void>;
}

/** Inline creation, then one row with Create task on the left and the count on the right. */
function TaskTableFooter(props: TaskTableFooterProps): ReactNode {
	const { taskCount, canCreate, isCreating, onToggleCreating } = props;

	return (
		<>
			{canCreate && isCreating && (
				<InlineCreateTask onClose={() => onToggleCreating(false)} onCreate={props.onCreate} />
			)}
			<div className="flex min-h-11 items-center justify-between border-t border-line-row pr-5">
				{canCreate && !isCreating ? (
					<CreateTaskButton onClick={() => onToggleCreating(true)} />
				) : (
					<span />
				)}
				<span className="text-caption text-muted">{countOf(taskCount, 'task')}</span>
			</div>
		</>
	);
}

export function TaskTable(props: TaskTableProps): ReactNode {
	const { tasks, members, isCreating, onToggleCreating } = props;
	const { actor } = useSignedInSession();
	const { project } = useProjectOutlet();
	const { onManageStatuses } = useShellActions();
	const permissions = getProjectPermissions(actor, project.myRole, project.status);
	const { canManage, canEditTasks } = permissions;
	const today = getLocalToday();

	return (
		<div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-input border border-line">
			<div className="min-h-0 flex-1 overflow-auto">
				<div className="min-w-212 max-md:min-w-0">
					<TaskTableHeader sort={props.sort} onSort={props.onSort} />
					{tasks.map((task) => (
						<TaskRow
							key={task.id}
							task={task}
							assignee={members.find((member) => member.id === task.assigneeId)}
							statuses={props.statuses}
							canEditStatus={canEditTasks}
							canCancel={canEditTasks}
							barColor={project.progressColor ?? null}
							isOverdue={isOverdue(task, today)}
							onOpen={() => props.onOpenTask(task.id)}
							onTaskChange={props.onTaskChange}
							onManageStatuses={canManage ? onManageStatuses : undefined}
						/>
					))}
				</div>
			</div>
			<TaskTableFooter
				taskCount={tasks.length}
				canCreate={canEditTasks}
				isCreating={isCreating}
				onToggleCreating={onToggleCreating}
				onCreate={props.onCreate}
			/>
		</div>
	);
}
