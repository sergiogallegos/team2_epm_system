import { UserSelect } from '../components/UserSelect';
import { ReactNode, useCallback, useEffect, useState } from 'react';
import { request } from '../api/client';
import { Actor, Project, Summary, Task } from '../types/models';
import { ActionForm } from '../components/ActionForm';
import { TaskCard } from '../components/TaskCard';
import { Pagination } from '../components/Pagination';

interface DashboardPageProps {
	actor: Actor;
	token: string;
	onOpen: (project: Project) => void;
}

/** The dashboard combines the three read-only endpoints designed in Part 1. */
export function DashboardPage({ actor, token, onOpen }: DashboardPageProps): ReactNode {
	const [projects, setProjects] = useState<Project[]>([]);
	const [tasks, setTasks] = useState<Task[]>([]);
	const [summary, setSummary] = useState<Summary>({ todo: 0, inProgress: 0, done: 0 });
	const [offset, setOffset] = useState(0);
	const [taskOffset, setTaskOffset] = useState(0);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState('');

	const load = useCallback(
		() =>
			Promise.all([
				request<Project[]>(`/dashboard/projects?offset=${offset}`, token),
				request<Task[]>(`/dashboard/tasks?offset=${taskOffset}`, token),
				request<Summary>('/dashboard/summary', token),
			]),
		[token, offset, taskOffset],
	);

	const refresh = useCallback(async (): Promise<void> => {
		const [p, t, s] = await load();
		setProjects(p);
		setTasks(t);
		setSummary(s);
	}, [load]);

	useEffect(() => {
		let active = true;
		setLoading(true);
		setError('');
		load()
			.then(([p, t, s]) => {
				if (active) {
					setProjects(p);
					setTasks(t);
					setSummary(s);
				}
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
	}, [load]);

	return (
		<>
			<h1>My dashboard</h1>
			<p className="muted">Your projects and assigned work.</p>
			{loading ? (
				<p role="status">Loading dashboard…</p>
			) : error ? (
				<p role="alert">{error} Try signing in again if your session expired.</p>
			) : (
				<>
					<div className="stats">
						<section>
							<strong>{summary.todo}</strong>To Do
						</section>
						<section>
							<strong>{summary.inProgress}</strong>In Progress
						</section>
						<section>
							<strong>{summary.done}</strong>Done
						</section>
					</div>
					<div className="columns">
						<section>
							<h2>My projects</h2>
							{projects.length === 0 && <p>No projects on this page. Ask a manager to add you.</p>}
							{projects.map((project) => (
								<button className="project-link" key={project.id} onClick={() => onOpen(project)}>
									<strong>{project.name}</strong>
									<span>
										{project.status} · {project.dueDate ?? 'No deadline'}
									</span>
								</button>
							))}
							<Pagination offset={offset} count={projects.length} onChange={setOffset} />
							{actor.role !== 'TEAM_MEMBER' && (
								<details>
									<summary>Create a project</summary>
									<ActionForm
										label="Create project"
										reset
										onSave={async (values) => {
											await request('/projects', token, 'POST', values);
											await refresh();
										}}
									>
										<label>
											Name
											<input name="name" required maxLength={120} />
										</label>
										<label>
											Description
											<textarea name="description" maxLength={2000} />
										</label>
										<label>
											Due date (optional)
											<input name="dueDate" type="date" />
										</label>
									</ActionForm>
								</details>
							)}
						</section>
						<section>
							<h2>My tasks</h2>
							{tasks.length === 0 && <p>No assigned tasks on this page.</p>}
							{tasks.map((task) => (
								<TaskCard key={task.id} task={task} actor={actor} token={token} refresh={refresh} />
							))}
							<Pagination offset={taskOffset} count={tasks.length} onChange={setTaskOffset} />
						</section>
					</div>
				</>
			)}
			{actor.role === 'ADMIN' && (
				<section>
					<h2>Assign a user role</h2>
					<p>
						Select a registered user. The new role takes effect when they sign in again. Existing
						tokens expire after one hour.
					</p>
					<ActionForm
						label="Update role"
						onSave={async (values) => {
							await request(`/users/${values.userId}/role`, token, 'PATCH', { role: values.role });
						}}
					>
						<UserSelect token={token} />
						<label>
							Role
							<select name="role">
								<option value="TEAM_MEMBER">Team Member</option>
								<option value="PROJECT_MANAGER">Project Manager</option>
								<option value="ADMIN">Admin</option>
							</select>
						</label>
					</ActionForm>
				</section>
			)}
		</>
	);
}
