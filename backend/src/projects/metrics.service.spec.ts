import { Repository } from 'typeorm';
import { Actor, Role, TaskPriority, TaskStatus } from '../common/types';
import { Task } from '../tasks/task.entity';
import {
	calculateDashboardMetrics,
	calculateProjectMetrics,
	DashboardTask,
	getHealthLabel,
	MemberName,
	MetricsService,
	MetricTask,
} from './metrics.service';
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

const MEMBERS: MemberName[] = [
	{ userId: 'javier', fullName: 'Javier Aguilar' },
	{ userId: 'marco', fullName: 'Marco Gutiérrez' },
	{ userId: 'areli', fullName: 'Areli Chacón' },
];

function dashboardTask(
	taskNumber: number,
	assigneeId: string | null,
	[priority, estimatedHours]: [TaskPriority, number | null],
	base: MetricTask,
): DashboardTask {
	return {
		...base,
		id: `t${taskNumber}`,
		taskNumber,
		title: `Task ${taskNumber}`,
		assigneeId,
		priority,
		estimatedHours,
	};
}

/** The same acceptance fixture, with its assignees, priorities, and hours. */
const DASHBOARD_FIXTURE: DashboardTask[] = [
	dashboardTask(1, 'javier', [TaskPriority.HIGH, 16], FIXTURE[0]),
	dashboardTask(2, 'marco', [TaskPriority.MEDIUM, 12], FIXTURE[1]),
	dashboardTask(3, 'areli', [TaskPriority.MEDIUM, 8], FIXTURE[2]),
	dashboardTask(4, null, [TaskPriority.LOW, 6], FIXTURE[3]),
	dashboardTask(5, 'marco', [TaskPriority.HIGH, 4], FIXTURE[4]),
	dashboardTask(6, 'areli', [TaskPriority.LOW, 2], FIXTURE[5]),
	dashboardTask(7, 'marco', [TaskPriority.HIGH, 6], FIXTURE[6]),
];

describe('calculateDashboardMetrics', () => {
	const fixture = calculateDashboardMetrics(DASHBOARD_FIXTURE, TODAY, MEMBERS);

	test('matches the fixture counts', () => {
		expect(fixture).toMatchObject({
			hasEnoughData: true,
			overdue: 1,
			dueIn7Days: 0,
			unassigned: 1,
			statusCounts: { todo: 3, inProgress: 2, done: 2 },
			priorityCounts: { high: 2, medium: 1, low: 2 },
		});
	});

	test('matches the fixture workload, with Unassigned last', () => {
		expect(fixture.workload).toEqual([
			{ userId: 'areli', fullName: 'Areli Chacón', openTasks: 1, hoursLeft: 2 },
			{ userId: 'javier', fullName: 'Javier Aguilar', openTasks: 1, hoursLeft: 6 },
			{ userId: 'marco', fullName: 'Marco Gutiérrez', openTasks: 2, hoursLeft: 14 },
			{ userId: null, fullName: null, openTasks: 1, hoursLeft: 6 },
		]);
	});

	test('matches the fixture needs attention, in due date order', () => {
		expect(fixture.needsAttention).toEqual([
			{
				id: 't5',
				taskNumber: 5,
				title: 'Task 5',
				assigneeName: 'Marco Gutiérrez',
				progress: 40,
				dueDate: '2026-10-27',
				reason: 'OVERDUE',
				daysUntilDue: -5,
			},
			{
				id: 't4',
				taskNumber: 4,
				title: 'Task 4',
				assigneeName: null,
				progress: 0,
				dueDate: '2026-11-20',
				reason: 'UNASSIGNED',
				daysUntilDue: 19,
			},
		]);
	});

	test('the fixture health is 90, HEALTHY', () => {
		const { health } = calculateProjectMetrics(FIXTURE, TODAY);
		expect(health).toBe(90);
		expect(getHealthLabel(health)).toBe('HEALTHY');
	});

	test.each([
		[100, 'HEALTHY'],
		[80, 'HEALTHY'],
		[79, 'AT RISK'],
		[50, 'AT RISK'],
		[49, 'CRITICAL'],
		[0, 'CRITICAL'],
	])('health %i is %s', (health, label) => {
		expect(getHealthLabel(health)).toBe(label);
	});

	describe('the empty state', () => {
		const started = FIXTURE[0];

		test('with no tasks', () => {
			expect(calculateDashboardMetrics([], TODAY, MEMBERS).hasEnoughData).toBe(false);
		});

		test.each<[string, Partial<DashboardTask>]>([
			['no start date', { startDate: null }],
			['no due date', { dueDate: null }],
			['no assignee', { assigneeId: null }],
		])('when the only task has %s', (_name, change) => {
			const tasks = [{ ...dashboardTask(1, 'marco', [TaskPriority.LOW, 1], started), ...change }];
			expect(calculateDashboardMetrics(tasks, TODAY, MEMBERS).hasEnoughData).toBe(false);
		});

		test('one complete task among incomplete ones is enough', () => {
			const tasks = [
				dashboardTask(1, null, [TaskPriority.LOW, 1], started),
				dashboardTask(2, 'marco', [TaskPriority.LOW, 1], started),
			];
			expect(calculateDashboardMetrics(tasks, TODAY, MEMBERS).hasEnoughData).toBe(true);
		});
	});

	test('everything cancelled counts as no work, with members still listed', () => {
		const tasks = DASHBOARD_FIXTURE.map((item) => ({ ...item, status: TaskStatus.CANCELLED }));
		const result = calculateDashboardMetrics(tasks, TODAY, MEMBERS);
		expect(result).toMatchObject({
			hasEnoughData: false,
			overdue: 0,
			dueIn7Days: 0,
			unassigned: 0,
			statusCounts: { todo: 0, inProgress: 0, done: 0 },
			priorityCounts: { high: 0, medium: 0, low: 0 },
			needsAttention: [],
		});
		expect(result.workload.map((entry) => entry.openTasks)).toEqual([0, 0, 0]);
	});

	test('a cancelled task changes nothing', () => {
		const cancelled = {
			...dashboardTask(8, null, [TaskPriority.HIGH, 50], FIXTURE[4]),
			status: TaskStatus.CANCELLED,
		};
		expect(calculateDashboardMetrics([...DASHBOARD_FIXTURE, cancelled], TODAY, MEMBERS)).toEqual(
			fixture,
		);
	});

	test('nobody assigned: no data yet, all work on the Unassigned row', () => {
		const tasks = DASHBOARD_FIXTURE.map((item) => ({ ...item, assigneeId: null }));
		const result = calculateDashboardMetrics(tasks, TODAY, MEMBERS);
		expect(result.hasEnoughData).toBe(false);
		expect(result.unassigned).toBe(5);
		expect(result.workload.at(-1)).toEqual({
			userId: null,
			fullName: null,
			openTasks: 5,
			hoursLeft: 29, // 6.4 + 12 + 6 + 2.4 + 2 = 28.8
		});
		expect(result.workload.slice(0, -1).every((entry) => entry.openTasks === 0)).toBe(true);
		expect(result.needsAttention).toHaveLength(5);
	});

	test('no estimated hours: open tasks still count, with 0 hours left', () => {
		const tasks = DASHBOARD_FIXTURE.map((item) => ({ ...item, estimatedHours: null }));
		const result = calculateDashboardMetrics(tasks, TODAY, MEMBERS);
		expect(result.workload.map((entry) => [entry.openTasks, entry.hoursLeft])).toEqual([
			[1, 0],
			[1, 0],
			[2, 0],
			[1, 0],
		]);
		expect(result.hasEnoughData).toBe(true);
	});

	test('due in 7 days covers today through 7 days ahead, and only open tasks', () => {
		const due = (dueDate: string, status = TaskStatus.TODO): DashboardTask =>
			dashboardTask(1, 'marco', [TaskPriority.LOW, 1], task(status, null, dueDate));
		const count = (...tasks: DashboardTask[]): number =>
			calculateDashboardMetrics(tasks, TODAY, MEMBERS).dueIn7Days;
		expect(count(due('2026-11-01'))).toBe(1);
		expect(count(due('2026-11-08'))).toBe(1);
		expect(count(due('2026-11-09'))).toBe(0);
		expect(count(due('2026-10-31'))).toBe(0);
		expect(count(due('2026-11-03', TaskStatus.DONE))).toBe(0);
	});

	test('a task due today is due soon, not overdue, and undated tasks sort last', () => {
		const result = calculateDashboardMetrics(
			[
				dashboardTask(1, null, [TaskPriority.LOW, 1], task(TaskStatus.TODO, null, null)),
				dashboardTask(2, 'marco', [TaskPriority.LOW, 1], task(TaskStatus.TODO, null, TODAY)),
			],
			TODAY,
			MEMBERS,
		);
		expect(result.overdue).toBe(0);
		expect(
			result.needsAttention.map((row) => [row.taskNumber, row.reason, row.daysUntilDue]),
		).toEqual([
			[2, 'DUE_SOON', 0],
			[1, 'UNASSIGNED', null],
		]);
	});

	test('a Done task is never overdue or in needs attention', () => {
		const done = dashboardTask(
			1,
			null,
			[TaskPriority.LOW, 1],
			task(TaskStatus.DONE, null, '2026-10-01'),
		);
		expect(calculateDashboardMetrics([done], TODAY, MEMBERS)).toMatchObject({
			overdue: 0,
			unassigned: 0,
			needsAttention: [],
		});
	});
});

describe('MetricsService', () => {
	const ACTOR: Actor = { userId: 'u1', email: 'a@example.com', role: Role.TEAM_MEMBER };

	test('checks access, then calculates from the injected clock', async () => {
		const find = jest.fn().mockResolvedValue(FIXTURE);
		const requireAccess = jest.fn().mockResolvedValue({});
		const service = new MetricsService(
			{ find } as unknown as Repository<Task>,
			{
				requireAccess,
				listMemberNames: jest.fn().mockResolvedValue([]),
			} as unknown as ProjectsService,
			() => new Date(2026, 10, 1, 12),
		);

		const metrics = await service.getProjectMetrics('p1', ACTOR);

		expect(requireAccess).toHaveBeenCalledWith('p1', ACTOR);
		expect(metrics).toMatchObject({ pp: 47, proy: '2026-11-18', health: 90 });
	});

	test('prefers the date the caller sends over the clock', async () => {
		const service = new MetricsService(
			{ find: jest.fn().mockResolvedValue(FIXTURE) } as unknown as Repository<Task>,
			{
				requireAccess: jest.fn().mockResolvedValue({}),
				listMemberNames: jest.fn().mockResolvedValue([]),
			} as unknown as ProjectsService,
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
