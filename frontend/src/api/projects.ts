import { Project, ProjectSummary } from '../types/models';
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

export function createProject(token: string, values: Record<string, string>): Promise<Project> {
	return request<Project>('/projects', token, 'POST', values);
}
