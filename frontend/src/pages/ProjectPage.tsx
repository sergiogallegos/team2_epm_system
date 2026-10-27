import { UserSelect } from '../components/UserSelect';
import { useUsers } from '../hooks/useUsers';
import { ReactNode, useCallback, useEffect, useState } from 'react';
import { request } from '../api/client';
import { Actor, Project, Task } from '../types/models';
import { ActionForm } from '../components/ActionForm';
import { TaskCard } from '../components/TaskCard';
import { Pagination } from '../components/Pagination';

interface ProjectPageProps {
	project: Project;
	actor: Actor;
	token: string;
	onBack: () => void;
}

/** Project workspace: members read tasks; managers create and maintain them. */
export function ProjectPage({ project, actor, token, onBack }: ProjectPageProps): ReactNode {
	const [current, setCurrent] = useState(project);
	const [memberRevision, setMemberRevision] = useState(0);
	const members = useUsers(`/projects/${project.id}/members`, token, memberRevision);
	const [tasks, setTasks] = useState<Task[]>([]);
	const [offset, setOffset] = useState(0);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState('');

	const refresh = useCallback(async (): Promise<void> => {
		const data = await request<Task[]>(`/projects/${project.id}/tasks?offset=${offset}`, token);
		setTasks(data);
	}, [project.id, token, offset]);

	useEffect(() => {
		let active = true;
		setLoading(true);
		setError('');
		request<Task[]>(`/projects/${project.id}/tasks?offset=${offset}`, token)
			.then((data) => {
				if (active) setTasks(data);
			})
			.catch((failure: Error) => {
				if (active) setError(failure.message);
			})
			.finally(() => {
				if (active) setLoading(false);
			});

		return () => {
			active = false;
		};
	}, [project.id, token, offset]);
	const canManage = actor.role !== 'TEAM_MEMBER';

	return (
		<>
			<button className="secondary" onClick={onBack}>
				← My dashboard
			</button>
			<h1>{current.name}</h1>
			<p>{current.description || 'No description.'}</p>
			<p className="muted">
				{current.status} · Due: {current.dueDate ?? 'Not set'}
			</p>
			{canManage && (
				<section>
					<h2>Manage project</h2>
					<details>
						<summary>Edit project</summary>
						<ActionForm
							label="Save project"
							onSave={async (values) =>
								setCurrent(
									await request<Project>(`/projects/${project.id}`, token, 'PATCH', values),
								)
							}
						>
							<label>
								Name
								<input name="name" required maxLength={120} defaultValue={current.name} />
							</label>
							<label>
								Description
								<textarea name="description" maxLength={2000} defaultValue={current.description} />
							</label>
							<label>
								Due date
								<input name="dueDate" type="date" defaultValue={current.dueDate ?? ''} />
							</label>
							<label>
								Status
								<select name="status" defaultValue={current.status}>
									<option>ACTIVE</option>
									<option>COMPLETED</option>
								</select>
							</label>
						</ActionForm>
					</details>
					<details>
						<summary>Add a member</summary>
						<p>Select someone who is not already a member. Users register only once.</p>
						{members.loading ? (
							<p role="status">Loading current members…</p>
						) : members.error ? (
							<p role="alert">{members.error}</p>
						) : (
							<>
								<p>
									<strong>Current members</strong>
								</p>
								<ul>
									{members.users.map((user) => (
										<li key={user.id}>{user.email}</li>
									))}
								</ul>
							</>
						)}
						<ActionForm
							label="Add member"
							reset
							onSave={async (values) => {
								await request(`/projects/${project.id}/members`, token, 'POST', values);
								setMemberRevision((value) => value + 1);
							}}
						>
							<UserSelect
								token={token}
								label="New member"
								revision={memberRevision}
								excludeIds={members.users.map((user) => user.id)}
							/>
						</ActionForm>
					</details>
					<details>
						<summary>Create a task</summary>
						<ActionForm
							label="Create task"
							reset
							onSave={async (values) => {
								await request(`/projects/${project.id}/tasks`, token, 'POST', values);
								await refresh();
							}}
						>
							<label>
								Title
								<input name="title" required maxLength={120} />
							</label>
							<label>
								Description
								<textarea name="description" maxLength={2000} />
							</label>
							<UserSelect
								token={token}
								path={`/projects/${project.id}/members`}
								name="assigneeId"
								label="Assignee (optional)"
								required={false}
								revision={memberRevision}
							/>
							<label>
								Due date (optional)
								<input name="dueDate" type="date" />
							</label>
						</ActionForm>
					</details>
				</section>
			)}
			<section>
				<h2>Project tasks</h2>
				{loading ? (
					<p role="status">Loading tasks…</p>
				) : error ? (
					<p role="alert">{error}</p>
				) : (
					<>
						{tasks.length === 0 && <p>No tasks on this page.</p>}
						{tasks.map((task) => (
							<TaskCard
								key={task.id}
								task={task}
								actor={actor}
								token={token}
								refresh={refresh}
								members={members.users}
								memberRevision={memberRevision}
							/>
						))}
						<Pagination offset={offset} count={tasks.length} onChange={setOffset} />
					</>
				)}
			</section>
		</>
	);
}
