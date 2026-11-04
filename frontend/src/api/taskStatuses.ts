import { TaskStatus, TaskStatusDefinition } from '../types/models';
import { request } from './client';

export type TaskStatusChanges = Partial<
	Pick<TaskStatusDefinition, 'name' | 'color' | 'category' | 'isActive'>
> & { isDefault?: true };

export interface NewTaskStatus {
	name: string;
	category: TaskStatus;
	color: string;
}

export function listTaskStatuses(
	token: string,
	projectId: string,
): Promise<TaskStatusDefinition[]> {
	return request<TaskStatusDefinition[]>(`/projects/${projectId}/task-statuses`, token);
}

export function createTaskStatus(
	token: string,
	projectId: string,
	status: NewTaskStatus,
): Promise<TaskStatusDefinition> {
	return request<TaskStatusDefinition>(
		`/projects/${projectId}/task-statuses`,
		token,
		'POST',
		status,
	);
}

export function updateTaskStatus(
	token: string,
	statusId: string,
	changes: TaskStatusChanges,
): Promise<TaskStatusDefinition> {
	return request<TaskStatusDefinition>(`/task-statuses/${statusId}`, token, 'PATCH', changes);
}

export function moveTaskStatus(
	token: string,
	statusId: string,
	direction: 'up' | 'down',
): Promise<TaskStatusDefinition> {
	return request<TaskStatusDefinition>(`/task-statuses/${statusId}/position`, token, 'PATCH', {
		direction,
	});
}

export function deleteTaskStatus(token: string, statusId: string): Promise<void> {
	return request<void>(`/task-statuses/${statusId}`, token, 'DELETE');
}
