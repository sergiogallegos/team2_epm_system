import { useCallback } from 'react';
import { request } from '../../../services/client';
import { getProjectMetrics } from '../../../services/metrics';
import { HealthLabel, ProjectSummary, Task } from '../../../types/models';
import { getLocalToday } from '../../../utils/workingDays';
import { useLoad } from '../../../hooks/useLoad';

const PAGE_SIZE = 100;
const NO_TASKS: Task[] = [];
const NO_HEALTH = new Map<string, HealthLabel>();

export interface MyWork {
	tasks: Task[];
	/** Each active project's health; Completed projects have none. */
	health: Map<string, HealthLabel>;
	isLoading: boolean;
	error: string;
}

/** Contract 33 pages its results, so every page is read and nothing silently goes missing. */
async function loadAllMyTasks(token: string): Promise<Task[]> {
	const tasks: Task[] = [];

	for (let offset = 0; ; offset += PAGE_SIZE) {
		const page = await request<Task[]>(
			`/dashboard/tasks?offset=${offset}&limit=${PAGE_SIZE}`,
			token,
		);
		tasks.push(...page);

		if (page.length < PAGE_SIZE) return tasks;
	}
}

async function loadHealth(
	token: string,
	projects: ProjectSummary[],
): Promise<Map<string, HealthLabel>> {
	const active = projects.filter((project) => project.status !== 'COMPLETED');
	const today = getLocalToday();
	const metrics = await Promise.all(
		active.map((project) => getProjectMetrics(token, project.id, today)),
	);

	return new Map(active.map((project, index) => [project.id, metrics[index].healthLabel]));
}

/** Your tasks across every project and how each of your projects is doing (contracts 32–37). */
export function useMyWork(token: string, projects: ProjectSummary[]): MyWork {
	const load = useCallback(
		() => Promise.all([loadAllMyTasks(token), loadHealth(token, projects)]),
		[token, projects],
	);
	const { data, error, isLoading } = useLoad(load);

	return {
		tasks: data?.[0] ?? NO_TASKS,
		health: data?.[1] ?? NO_HEALTH,
		isLoading,
		error: error?.message ?? '',
	};
}
