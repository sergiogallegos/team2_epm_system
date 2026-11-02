import { ProjectMetrics } from '../types/models';
import { request } from './client';

export function getProjectMetrics(token: string, projectId: string): Promise<ProjectMetrics> {
	return request<ProjectMetrics>(`/projects/${projectId}/metrics`, token);
}
