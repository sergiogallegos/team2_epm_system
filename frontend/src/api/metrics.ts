import { ProjectMetrics } from '../types/models';
import { request } from './client';

/** Today is the user's calendar date, so the bar agrees with the overdue dates in the List. */
export function getProjectMetrics(
	token: string,
	projectId: string,
	today: string,
): Promise<ProjectMetrics> {
	return request<ProjectMetrics>(`/projects/${projectId}/metrics?today=${today}`, token);
}
