import { UserSelect } from '../components/UserSelect';
import { useUsers } from '../hooks/useUsers';
import { ReactNode, useCallback, useEffect, useState } from 'react';
import { request } from '../api/client';
import { Project, ProjectMember, Task } from '../types/models';
import { ActionForm } from '../components/ActionForm';
import { TaskCard } from '../components/TaskCard';
import { Pagination } from '../components/Pagination';
import { Card } from '../components/ui/Card';
import { Disclosure } from '../components/ui/Disclosure';
import { ErrorMessage } from '../components/ui/ErrorMessage';
import { FormField } from '../components/ui/FormField';
import { PageContent } from '../components/ui/PageContent';
import { PageTitle } from '../components/ui/PageTitle';
import { SectionTitle } from '../components/ui/SectionTitle';
import { SelectInput } from '../components/ui/SelectInput';
import { StatusMessage } from '../components/ui/StatusMessage';
import { TextArea } from '../components/ui/TextArea';
import { TextInput } from '../components/ui/TextInput';
import { AddMemberForm } from '../components/members/AddMemberForm';
import { MemberRow } from '../components/members/MemberRow';
import { useProjectOutlet } from '../hooks/useProjectOutlet';
import { useProjectPermissions } from '../hooks/useProjectPermissions';
import { useSignedInSession } from '../hooks/useSession';

/** Project workspace: members read tasks; managers create and maintain them. */
export function ProjectPage(): ReactNode {
	const { project, onProjectChange } = useProjectOutlet();
	const { actor, token } = useSignedInSession();
	const [current, setCurrent] = useState<Project>(project);
	const [memberRevision, setMemberRevision] = useState(0);
	const members = useUsers<ProjectMember>(`/projects/${project.id}/members`, token, memberRevision);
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
	const { canManage } = useProjectPermissions(project.myRole);
	const onMembersChange = async (): Promise<void> => {
		setMemberRevision((value) => value + 1);
		await onProjectChange();
	};

	return (
		<PageContent>
			<PageTitle>{current.name}</PageTitle>
			<p className="my-3">{current.description || 'No description.'}</p>
			<p className="my-3 text-muted">
				{current.status} · Due: {current.dueDate ?? 'Not set'}
			</p>
			{canManage && (
				<Card>
					<SectionTitle>Manage project</SectionTitle>
					<Disclosure summary="Edit project">
						<ActionForm
							label="Save project"
							onSave={async (values) => {
								setCurrent(
									await request<Project>(`/projects/${project.id}`, token, 'PATCH', values),
								);
								await onProjectChange();
							}}
						>
							<FormField label="Name">
								<TextInput name="name" required maxLength={120} defaultValue={current.name} />
							</FormField>
							<FormField label="Description">
								<TextArea name="description" maxLength={2000} defaultValue={current.description} />
							</FormField>
							<FormField label="Due date">
								<TextInput name="dueDate" type="date" defaultValue={current.dueDate ?? ''} />
							</FormField>
							<FormField label="Status">
								<SelectInput name="status" defaultValue={current.status}>
									<option>ACTIVE</option>
									<option>COMPLETED</option>
								</SelectInput>
							</FormField>
						</ActionForm>
					</Disclosure>
					<Disclosure summary="Add a member">
						{members.loading ? (
							<StatusMessage>Loading current members…</StatusMessage>
						) : members.error ? (
							<ErrorMessage>{members.error}</ErrorMessage>
						) : (
							<>
								<p className="my-3">
									<strong className="font-bold">Current members</strong>
								</p>
								<ul>
									{members.users.map((user) => (
										<MemberRow
											key={user.id}
											projectId={project.id}
											member={user}
											canManage={canManage}
											onChange={onMembersChange}
										/>
									))}
								</ul>
							</>
						)}
						<AddMemberForm
							projectId={project.id}
							memberIds={members.users.map((user) => user.id)}
							revision={memberRevision}
							onAdded={onMembersChange}
						/>
					</Disclosure>
					<Disclosure summary="Create a task">
						<ActionForm
							label="Create task"
							reset
							onSave={async (values) => {
								await request(`/projects/${project.id}/tasks`, token, 'POST', values);
								await refresh();
							}}
						>
							<FormField label="Title">
								<TextInput name="title" required maxLength={120} />
							</FormField>
							<FormField label="Description">
								<TextArea name="description" maxLength={2000} />
							</FormField>
							<UserSelect
								token={token}
								path={`/projects/${project.id}/members`}
								name="assigneeId"
								label="Assignee (optional)"
								required={false}
								revision={memberRevision}
							/>
							<FormField label="Due date (optional)">
								<TextInput name="dueDate" type="date" />
							</FormField>
						</ActionForm>
					</Disclosure>
				</Card>
			)}
			<Card>
				<SectionTitle>Project tasks</SectionTitle>
				{loading ? (
					<StatusMessage>Loading tasks…</StatusMessage>
				) : error ? (
					<ErrorMessage>{error}</ErrorMessage>
				) : (
					<>
						{tasks.length === 0 && <p className="my-3">No tasks on this page.</p>}
						{tasks.map((task) => (
							<TaskCard
								key={task.id}
								task={task}
								actor={actor}
								token={token}
								refresh={refresh}
								projectRole={project.myRole}
								members={members.users}
								memberRevision={memberRevision}
							/>
						))}
						<Pagination offset={offset} count={tasks.length} onChange={setOffset} />
					</>
				)}
			</Card>
		</PageContent>
	);
}
