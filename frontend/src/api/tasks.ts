import { OpenTaskCount, Task, TaskChanges } from '../types/models';
import { request } from './client';

const PAGE_SIZE = 100;
const taskWrites = new EventTarget();

/** Tells subscribers once a write has succeeded, so every screen's changes reach the metrics. */
async function announceWrite<T>(write: Promise<T>): Promise<T> {
	const result = await write;
	taskWrites.dispatchEvent(new Event('write'));

	return result;
}

export function subscribeToTaskWrites(listener: () => void): () => void {
	taskWrites.addEventListener('write', listener);

	return () => taskWrites.removeEventListener('write', listener);
}

/** Reads every bounded page, because List and Board show a project's whole task set. */
export async function listAllTasks(
	token: string,
	projectId: string,
	query: string,
): Promise<Task[]> {
	const tasks: Task[] = [];

	for (let offset = 0; ; offset += PAGE_SIZE) {
		const separator = query ? `${query}&` : '';
		const page = await request<Task[]>(
			`/projects/${projectId}/tasks?${separator}offset=${offset}&limit=${PAGE_SIZE}`,
			token,
		);
		tasks.push(...page);

		if (page.length < PAGE_SIZE) return tasks;
	}
}

export function createTask(
	token: string,
	projectId: string,
	title: string,
	statusId?: string,
): Promise<Task> {
	return announceWrite(
		request<Task>(`/projects/${projectId}/tasks`, token, 'POST', { title, statusId }),
	);
}

export function updateTask(token: string, taskId: string, changes: TaskChanges): Promise<Task> {
	return announceWrite(request<Task>(`/tasks/${taskId}`, token, 'PATCH', changes));
}

export function cancelTask(token: string, taskId: string): Promise<Task> {
	return announceWrite(request<Task>(`/tasks/${taskId}/cancel`, token, 'POST'));
}

export function restoreTask(token: string, taskId: string): Promise<Task> {
	return announceWrite(request<Task>(`/tasks/${taskId}/restore`, token, 'POST'));
}

export function deleteTask(token: string, taskId: string): Promise<void> {
	return announceWrite(request<void>(`/tasks/${taskId}`, token, 'DELETE'));
}

export function getOpenTaskCounts(token: string, projectId: string): Promise<OpenTaskCount[]> {
	return request<OpenTaskCount[]>(`/projects/${projectId}/open-task-counts`, token);
}
