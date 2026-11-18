import { ReactNode } from 'react';
import { getAttentionLabel } from '../../dashboard/dashboard';
import { MyAttentionItem } from '../myWork';
import { STATUS_LABELS, Task } from '../../../types/models';
import { DashboardCard, FILL_ROW_SCROLL } from '../../dashboard/components/DashboardCard';
import { REASON_CLASSES } from '../../dashboard/components/NeedsAttentionCard';
import { TaskSummaryRow } from '../../dashboard/components/TaskSummaryRow';

interface TaskListProps {
	projectNames: Map<string, string>;
	onOpenTask: (task: Task) => void;
}

const ROW_CLASS = 'border-t border-line-row first:border-t-0';

interface MyTaskRowProps {
	task: Task;
	projectName: string;
	badge?: { label: string; tone: string };
	isOverdue?: boolean;
	onOpen: () => void;
}

/** One of your tasks, with its project in place of the Dashboard's assignee. */
function MyTaskRow({ task, projectName, ...rest }: MyTaskRowProps): ReactNode {
	const detail = `${projectName} · ${STATUS_LABELS[task.status]} · ${task.progress}% done`;

	const { taskNumber, title, dueDate } = task;

	return <TaskSummaryRow {...{ taskNumber, title, dueDate, detail }} {...rest} />;
}

function Empty({ children }: { children: ReactNode }): ReactNode {
	return <p className="px-5 py-6 text-caption text-muted">{children}</p>;
}

export function MyAttentionCard(props: TaskListProps & { items: MyAttentionItem[] }): ReactNode {
	const { items, projectNames, onOpenTask } = props;

	return (
		<DashboardCard
			title="Needs attention"
			note="Your tasks overdue or due within 7 days"
			scrollClass={FILL_ROW_SCROLL}
		>
			{items.length === 0 && <Empty>Nothing needs attention right now.</Empty>}
			<ul>
				{items.map((item) => (
					<li key={item.task.id} className={ROW_CLASS}>
						<MyTaskRow
							task={item.task}
							projectName={projectNames.get(item.task.projectId) ?? ''}
							badge={{ label: getAttentionLabel(item), tone: REASON_CLASSES[item.reason] }}
							isOverdue={item.reason === 'OVERDUE'}
							onOpen={() => onOpenTask(item.task)}
						/>
					</li>
				))}
			</ul>
		</DashboardCard>
	);
}

export function MyOpenTasksCard(props: TaskListProps & { tasks: Task[] }): ReactNode {
	const { tasks, projectNames, onOpenTask } = props;

	return (
		<DashboardCard title="Your open tasks" note="By due date" scrollClass={FILL_ROW_SCROLL}>
			{tasks.length === 0 && <Empty>No open tasks are assigned to you.</Empty>}
			<ul>
				{tasks.map((task) => (
					<li key={task.id} className={ROW_CLASS}>
						<MyTaskRow
							task={task}
							projectName={projectNames.get(task.projectId) ?? ''}
							onOpen={() => onOpenTask(task)}
						/>
					</li>
				))}
			</ul>
		</DashboardCard>
	);
}
