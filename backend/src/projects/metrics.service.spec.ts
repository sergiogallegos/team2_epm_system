import { Repository } from 'typeorm';
import { Actor, Role, TaskStatus } from '../common/types';
import { Task } from '../tasks/task.entity';
import { calculateProjectMetrics, MetricsService, MetricTask } from './metrics.service';
import { ProjectsService } from './projects.service';

const TODAY = '2026-11-01';

function task(
	status: TaskStatus,
	startDate: string | null,
	dueDate: string | null,
	progress = 0,
): MetricTask {
	return { status, startDate, dueDate, progress };
}

/** The acceptance fixture in the contracts, for 2026-11-01. */
const FIXTURE: MetricTask[] = [
	task(TaskStatus.IN_PROGRESS, '2026-10-26', '2026-11-13', 60),
	task(TaskStatus.TODO, '2026-11-09', '2026-11-18'),
	task(TaskStatus.DONE, '2026-10-19', '2026-10-28', 100),
	task(TaskStatus.TODO, '2026-11-16', '2026-11-20'),
	task(TaskStatus.IN_PROGRESS, '2026-10-20', '2026-10-27', 40),
	task(TaskStatus.TODO, '2026-11-04', '2026-11-10'),
	task(TaskStatus.DONE, '2026-10-19', '2026-10-23', 100),
];

const EMPTY_METRICS = {
	pp: 0,
	planned: 0,
	dg: 0,
	spi: 1,
	proy: null,
	health: 100,
	startDate: null,
	endDate: null,
};

describe('calculateProjectMetrics', () => {
	test('matches the acceptance fixture', () => {
		expect(calculateProjectMetrics(FIXTURE, TODAY)).toEqual({
			pp: 47,
			planned: 46,
			dg: 1,
			spi: 1.02,
			proy: '2026-11-18',
			health: 90,
			startDate: '2026-10-19',
			endDate: '2026-11-20',
		});
	});

	test('has neutral values with no tasks', () => {
		expect(calculateProjectMetrics([], TODAY)).toEqual(EMPTY_METRICS);
	});

	test('has neutral values when every task is cancelled', () => {
		const tasks = [task(TaskStatus.CANCELLED, '2026-10-01', '2026-10-05', 50)];
		expect(calculateProjectMetrics(tasks, TODAY)).toEqual(EMPTY_METRICS);
	});

	test('leaving out a cancelled task does not change the result', () => {
		const tasks = [...FIXTURE, task(TaskStatus.CANCELLED, '2020-01-01', '2020-12-31', 5)];
		expect(calculateProjectMetrics(tasks, TODAY)).toEqual(calculateProjectMetrics(FIXTURE, TODAY));
	});

	test('weights tasks equally and has no projection with no dates', () => {
		const tasks = [task(TaskStatus.IN_PROGRESS, null, null, 50), task(TaskStatus.TODO, null, null)];
		expect(calculateProjectMetrics(tasks, TODAY)).toEqual({ ...EMPTY_METRICS, pp: 25, dg: 25 });
	});

	test('has no date range or projection with only start dates', () => {
		const tasks = [task(TaskStatus.IN_PROGRESS, '2026-10-26', null, 50)];
		const metrics = calculateProjectMetrics(tasks, TODAY);
		expect(metrics).toMatchObject({ proy: null, startDate: null, endDate: null });
	});

	test('reports the full shortfall when all tasks are at 0%', () => {
		const tasks = [
			task(TaskStatus.TODO, '2026-10-19', '2026-10-23'),
			task(TaskStatus.TODO, '2026-11-02', '2026-11-06'),
		];
		expect(calculateProjectMetrics(tasks, TODAY)).toMatchObject({
			pp: 0,
			planned: 50,
			dg: -50,
			spi: 0,
			proy: null,
			health: 40, // 100 − 50 behind − 10 for the one overdue task.
		});
	});

	test('counts DONE as 100 whatever its stored progress', () => {
		const tasks = [task(TaskStatus.DONE, null, null, 20)];
		expect(calculateProjectMetrics(tasks, TODAY).pp).toBe(100);
	});

	test('uses an SPI of 1 when nothing is planned yet', () => {
		const tasks = [task(TaskStatus.IN_PROGRESS, '2026-11-09', '2026-11-13', 50)];
		expect(calculateProjectMetrics(tasks, TODAY)).toMatchObject({
			planned: 0,
			spi: 1,
			proy: '2026-11-04', // 5 days × 50% = 3 working days, rounded up, after Sunday Nov 1.
		});
	});

	test('does not count today as planned until the due date arrives', () => {
		const tasks = [task(TaskStatus.TODO, '2026-11-02', '2026-11-06')];
		expect(calculateProjectMetrics(tasks, '2026-11-02').planned).toBe(0);
		expect(calculateProjectMetrics(tasks, '2026-11-04').planned).toBe(40);
		expect(calculateProjectMetrics(tasks, '2026-11-06').planned).toBe(100);
	});

	test('a task due today is not overdue, and one due yesterday is', () => {
		const tasks = [task(TaskStatus.DONE, null, null), task(TaskStatus.TODO, null, '2026-11-02')];
		expect(calculateProjectMetrics(tasks, '2026-11-02').health).toBe(100);
		expect(calculateProjectMetrics(tasks, '2026-11-03').health).toBe(90);
	});

	test('does not count a finished task as overdue', () => {
		const tasks = [task(TaskStatus.DONE, '2026-10-19', '2026-10-23', 100)];
		expect(calculateProjectMetrics(tasks, TODAY).health).toBe(100);
	});

	test('clamps Health at 0', () => {
		const tasks = Array.from({ length: 11 }, () => task(TaskStatus.TODO, null, '2026-10-01'));
		expect(calculateProjectMetrics(tasks, TODAY).health).toBe(0);
	});

	test('does not divide by zero for a weekend-only task', () => {
		const tasks = [task(TaskStatus.TODO, '2026-10-31', '2026-11-01', 40)];
		expect(calculateProjectMetrics(tasks, '2026-10-31')).toMatchObject({ pp: 40, planned: 0 });
	});

	test('avoids rounding a projection up from floating-point error', () => {
		// 10 working days at PP 70 and Planned 70: exactly 3 remain. A stray extra day would give Nov 3.
		const tasks = [task(TaskStatus.IN_PROGRESS, '2026-10-19', '2026-10-30', 70)];
		expect(calculateProjectMetrics(tasks, '2026-10-28')).toMatchObject({
			planned: 70,
			spi: 1,
			proy: '2026-11-02',
		});
	});

	test('counts working days correctly across many years', () => {
		// 2024-01-01 is a Monday; 260 weeks later is 2028-12-25, also a Monday: 1,300 working days.
		const tasks = [task(TaskStatus.IN_PROGRESS, '2024-01-01', '2028-12-24', 50)];
		expect(calculateProjectMetrics(tasks, '2024-01-01').proy).toBe('2026-06-29');
	});
});

describe('MetricsService', () => {
	const ACTOR: Actor = { userId: 'u1', email: 'a@example.com', role: Role.TEAM_MEMBER };

	test('checks access, then calculates from the injected clock', async () => {
		const find = jest.fn().mockResolvedValue(FIXTURE);
		const requireAccess = jest.fn().mockResolvedValue({});
		const service = new MetricsService(
			{ find } as unknown as Repository<Task>,
			{ requireAccess } as unknown as ProjectsService,
			() => new Date(2026, 10, 1, 12),
		);

		const metrics = await service.getProjectMetrics('p1', ACTOR);

		expect(requireAccess).toHaveBeenCalledWith('p1', ACTOR);
		expect(metrics).toMatchObject({ pp: 47, proy: '2026-11-18', health: 90 });
	});

	test('prefers the date the caller sends over the clock', async () => {
		const service = new MetricsService(
			{ find: jest.fn().mockResolvedValue(FIXTURE) } as unknown as Repository<Task>,
			{ requireAccess: jest.fn().mockResolvedValue({}) } as unknown as ProjectsService,
			() => new Date(2026, 10, 20, 12),
		);

		const metrics = await service.getProjectMetrics('p1', ACTOR, TODAY);

		expect(metrics).toMatchObject({ planned: 46, proy: '2026-11-18', health: 90 });
	});

	test('reads no tasks when access is refused', async () => {
		const find = jest.fn();
		const service = new MetricsService(
			{ find } as unknown as Repository<Task>,
			{
				requireAccess: jest.fn().mockRejectedValue(new Error('denied')),
			} as unknown as ProjectsService,
			() => new Date(2026, 10, 1),
		);

		await expect(service.getProjectMetrics('p1', ACTOR)).rejects.toThrow('denied');
		expect(find).not.toHaveBeenCalled();
	});
});
