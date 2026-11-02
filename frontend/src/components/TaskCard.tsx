import { UserSelect } from './UserSelect';
import { ReactNode, useState } from 'react';
import { request } from '../api/client';
import { getProjectPermissions } from '../hooks/useProjectPermissions';
import { Actor, ProjectRole, STATUS_LABELS, Task } from '../types/models';
import { ActionForm } from './ActionForm';
import { Disclosure } from './ui/Disclosure';
import { FormField } from './ui/FormField';
import { Select } from './ui/Select';
import { TextInput } from './ui/TextInput';

const OPEN_STATUSES = Object.entries(STATUS_LABELS).filter(([value]) => value !== 'CANCELLED');

interface TaskCardProps {
	task: Task;
	actor: Actor;
	token: string;
	refresh: () => Promise<void>;
	projectRole: ProjectRole | null;
	projectStatus?: string;
}

/** Server authorization remains authoritative even when controls are hidden. */
export function TaskCard(props: TaskCardProps): ReactNode {
	const { task, actor, token, refresh, projectRole, projectStatus } = props;
	const { canManage, canEditTaskStatus } = getProjectPermissions(actor, projectRole, projectStatus);
	const [isManaging, setIsManaging] = useState(false);
	const assignee = task.assigneeId === actor.userId ? actor.email : undefined;

	async function save(path: string, values: Record<string, string>): Promise<void> {
		await request(`/tasks/${task.id}/${path}`, token, 'PATCH', values);
		await refresh();
	}

	return (
		<article className="border-t border-line py-3.5 wrap-anywhere">
			<div className="flex flex-wrap items-center justify-between gap-2">
				<h3 className="my-1 font-bold">{task.title}</h3>
				<span className="rounded-badge border border-line bg-surface px-2 py-0.5 text-xs">
					{STATUS_LABELS[task.status]}
				</span>
			</div>
			<p className="my-1.5">{task.description || 'No description.'}</p>
			<p className="my-1.5 text-muted">Due: {task.dueDate ?? 'Not set'}</p>
			<small className="text-muted">
				Assignee: {assignee ?? (task.assigneeId ? 'Project member' : 'Unassigned')}
			</small>
			{canEditTaskStatus(task.assigneeId) && (
				<ActionForm label="Update status" onSave={(values) => save('status', values)}>
					<FormField label="Status">
						<Select name="status" defaultValue={task.status}>
							{OPEN_STATUSES.map(([value, label]) => (
								<option key={value} value={value}>
									{label}
								</option>
							))}
						</Select>
					</FormField>
				</ActionForm>
			)}
			{canManage && (
				<Disclosure
					summary="Manage assignment and deadline"
					onToggle={(event) => setIsManaging(event.currentTarget.open)}
				>
					<ActionForm label="Assign task" onSave={(values) => save('assignee', values)}>
						{isManaging && (
							<UserSelect
								token={token}
								path={`/projects/${task.projectId}/members`}
								label="Assignee"
								defaultValue={task.assigneeId ?? ''}
							/>
						)}
					</ActionForm>
					<ActionForm label="Set due date" onSave={(values) => save('due-date', values)}>
						<FormField label="Due date">
							<TextInput type="date" name="dueDate" required defaultValue={task.dueDate ?? ''} />
						</FormField>
					</ActionForm>
				</Disclosure>
			)}
		</article>
	);
}
