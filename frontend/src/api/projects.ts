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

export function addProjectMember(
	token: string,
	projectId: string,
	values: Record<string, string>,
): Promise<void> {
	return request<void>(`/projects/${projectId}/members`, token, 'POST', values);
}

export function updateProjectMemberRole(
	token: string,
	projectId: string,
	userId: string,
	role: ProjectRole,
): Promise<void> {
	return request<void>(`/projects/${projectId}/members/${userId}`, token, 'PATCH', { role });
}
