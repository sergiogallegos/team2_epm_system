import { UserSelect } from '../components/UserSelect';
import { ReactNode, useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { request } from '../api/client';
import { Project, ProjectRole, Summary, Task } from '../types/models';
import { ActionForm } from '../components/ActionForm';
import { StatCard } from '../components/StatCard';
import { TaskCard } from '../components/TaskCard';
import { Pagination } from '../components/Pagination';
import { Card } from '../components/ui/Card';
import { ErrorMessage } from '../components/ui/ErrorMessage';
import { FormField } from '../components/ui/FormField';
import { PageContent } from '../components/ui/PageContent';
import { PageTitle } from '../components/ui/PageTitle';
import { SectionTitle } from '../components/ui/SectionTitle';
import { SelectInput } from '../components/ui/SelectInput';
import { StatusMessage } from '../components/ui/StatusMessage';
import { WelcomePanel } from '../components/WelcomePanel';
import { useSignedInSession } from '../hooks/useSession';
import { useShellOutlet } from '../hooks/useShellOutlet';

/** Personal work (R4.1) combines the three read-only endpoints designed in Part 1. */
export function MyWorkPage(): ReactNode {
	const { actor, token } = useSignedInSession();
	const navigate = useNavigate();
	const { projectsState, onNewProject } = useShellOutlet();
	const getProjectRole = (task: Task): ProjectRole | null =>
		projectsState.projects.find((item) => item.id === task.projectId)?.myRole ?? null;
	const hasNoProjects = !projectsState.isLoading && projectsState.projects.length === 0;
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
		<PageContent>
			{hasNoProjects ? (
				<WelcomePanel onNewProject={onNewProject} />
			) : loading ? (
				<StatusMessage>Loading dashboard…</StatusMessage>
			) : error ? (
				<ErrorMessage>{error} Try signing in again if your session expired.</ErrorMessage>
			) : (
				<>
					<PageTitle>My work</PageTitle>
					<p className="my-3 text-muted">Your projects and assigned work.</p>
					<div className="grid grid-cols-3 gap-3.5 max-md:grid-cols-1">
						<StatCard label="To Do" value={summary.todo} />
						<StatCard label="In Progress" value={summary.inProgress} />
						<StatCard label="Done" value={summary.done} />
					</div>
					<div className="grid grid-cols-work items-start gap-5 max-md:grid-cols-1">
						<Card>
							<SectionTitle>My projects</SectionTitle>
							{projects.length === 0 && <p className="my-3">No projects on this page.</p>}
							{projects.map((project) => (
								<button
									className="my-3 flex w-full flex-col items-start rounded-input border border-line bg-white px-3.5 py-2.5 text-left hover:bg-surface"
									key={project.id}
									onClick={() => void navigate(`/projects/${project.id}/list`)}
								>
									<strong className="font-bold">{project.name}</strong>
									<span className="text-xs text-muted">
										{project.status} · {project.dueDate ?? 'No deadline'}
									</span>
								</button>
							))}
							<Pagination offset={offset} count={projects.length} onChange={setOffset} />
						</Card>
						<Card>
							<SectionTitle>My tasks</SectionTitle>
							{tasks.length === 0 && <p className="my-3">No assigned tasks on this page.</p>}
							{tasks.map((task) => (
								<TaskCard
									key={task.id}
									task={task}
									actor={actor}
									token={token}
									refresh={refresh}
									projectRole={getProjectRole(task)}
								/>
							))}
							<Pagination offset={taskOffset} count={tasks.length} onChange={setTaskOffset} />
						</Card>
					</div>
				</>
			)}
			{actor.role === 'ADMIN' && (
				<Card>
					<SectionTitle>Assign a user role</SectionTitle>
					<p className="my-3">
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
						<FormField label="Role">
							<SelectInput name="role">
								<option value="TEAM_MEMBER">Team Member</option>
								<option value="PROJECT_MANAGER">Project Manager</option>
								<option value="ADMIN">Admin</option>
							</SelectInput>
						</FormField>
					</ActionForm>
				</Card>
			)}
		</PageContent>
	);
}
