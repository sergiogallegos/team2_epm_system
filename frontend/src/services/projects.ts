import { Project, ProjectRole, ProjectSummary } from '../types/models';
import { request } from './client';

const PAGE_SIZE = 100;

/** Reads every bounded page so the sidebar and project routes never omit a project. */
export async function listAllProjects(token: string): Promise<ProjectSummary[]> {
	const projects: ProjectSummary[] = [];

	for (let offset = 0; ; offset += PAGE_SIZE) {
		const page = await request<ProjectSummary[]>(
			`/projects?offset=${offset}&limit=${PAGE_SIZE}`,
			token,
		);
		projects.push(...page);

		if (page.length < PAGE_SIZE) return projects;
	}
}

export function getProject(token: string, projectId: string): Promise<ProjectSummary> {
	return request<ProjectSummary>(`/projects/${projectId}`, token);
}

export function createProject(token: string, values: Record<string, string>): Promise<Project> {
	return request<Project>('/projects', token, 'POST', values);
}

export function removeProjectMember(
	token: string,
	projectId: string,
	userId: string,
): Promise<void> {
	return request<void>(`/projects/${projectId}/members/${userId}`, token, 'DELETE');
}

export function updateProjectMemberRole(
	token: string,
	projectId: string,
	userId: string,
	role: ProjectRole,
): Promise<void> {
	return request<void>(`/projects/${projectId}/members/${userId}`, token, 'PATCH', { role });
}

export interface ProjectChanges {
	name?: string;
	description?: string;
	dueDate?: string | null;
	status?: string;
	progressColor?: string | null;
}

export function updateProject(
	token: string,
	projectId: string,
	changes: ProjectChanges,
): Promise<Project> {
	return request<Project>(`/projects/${projectId}`, token, 'PATCH', changes);
}

export function deleteProject(token: string, projectId: string): Promise<void> {
	return request<void>(`/projects/${projectId}`, token, 'DELETE');
}

export function leaveProject(token: string, projectId: string): Promise<void> {
	return request<void>(`/projects/${projectId}/leave`, token, 'POST');
}

export function transferOwnership(token: string, projectId: string, userId: string): Promise<void> {
	return request<void>(`/projects/${projectId}/transfer`, token, 'POST', { userId });
}
