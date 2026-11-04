import { Inject, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';
import { Actor, TaskPriority, TaskStatus } from '../common/types';
import { Task } from '../tasks/task.entity';
import {
	DashboardMetricsDto,
	HealthLabel,
	NeedsAttentionDto,
	ProjectMetricsDto,
	ProjectMetricsResponseDto,
	WorkloadEntryDto,
} from './project.dto';
import { ProjectsService } from './projects.service';

export const CLOCK = Symbol('CLOCK');
export type Clock = () => Date;

export type MetricTask = Pick<Task, 'status' | 'progress' | 'startDate' | 'dueDate'>;

export type DashboardTask = MetricTask &
	Pick<Task, 'id' | 'taskNumber' | 'title' | 'assigneeId' | 'priority' | 'estimatedHours'>;

export interface MemberName {
	userId: string;
	fullName: string;
}

const DUE_SOON_DAYS = 7;

const MS_PER_DAY = 86_400_000;
const DAYS_PER_WEEK = 7;
const WORKING_DAYS_PER_WEEK = 5;
const EPOCH_WEEKDAY = 4; // 1970-01-01 was a Thursday.

/** Days since the epoch, so calendar dates compare and step without timezones. */
function toDayNumber(isoDate: string): number {
	return Date.parse(`${isoDate}T00:00:00Z`) / MS_PER_DAY;
}

function isWorkingDay(dayNumber: number): boolean {
	const weekday = (((dayNumber + EPOCH_WEEKDAY) % DAYS_PER_WEEK) + DAYS_PER_WEEK) % DAYS_PER_WEEK;

	return weekday !== 0 && weekday !== 6;
}

/** Monday to Friday, counting both ends. Whole weeks are multiplied, so far dates stay cheap. */
function countWorkingDays(firstDay: number, lastDay: number): number {
	if (lastDay < firstDay) return 0;

	const totalDays = lastDay - firstDay + 1;
	const wholeWeeks = Math.floor(totalDays / DAYS_PER_WEEK);
	let count = wholeWeeks * WORKING_DAYS_PER_WEEK;

	for (let day = firstDay + wholeWeeks * DAYS_PER_WEEK; day <= lastDay; day += 1) {
		if (isWorkingDay(day)) count += 1;
	}

	return count;
}

function addWorkingDays(isoDate: string, days: number): string {
	let day = toDayNumber(isoDate) + Math.floor(days / WORKING_DAYS_PER_WEEK) * DAYS_PER_WEEK;

	for (let left = days % WORKING_DAYS_PER_WEEK; left > 0;) {
		day += 1;

		if (isWorkingDay(day)) left -= 1;
	}

	return new Date(day * MS_PER_DAY).toISOString().slice(0, 10);
}

/** At least 1, so a weekend-only task still counts and the weighted sums cannot divide by zero. */
function getDuration({ startDate, dueDate }: MetricTask): number {
	if (!startDate || !dueDate) return 1;

	return Math.max(1, countWorkingDays(toDayNumber(startDate), toDayNumber(dueDate)));
}

function getPlannedShare(task: MetricTask, today: string): number {
	const { startDate, dueDate } = task;

	if (!startDate || !dueDate || today < startDate) return 0;
	if (today >= dueDate) return 1;

	return countWorkingDays(toDayNumber(startDate), toDayNumber(today) - 1) / getDuration(task);
}

/** Earliest start to latest due. Null unless both exist and are in order. */
function getDateRange(tasks: MetricTask[]): { startDate: string; endDate: string } | null {
	const starts = tasks.flatMap((task) => task.startDate ?? []).sort();
	const dues = tasks.flatMap((task) => task.dueDate ?? []).sort();
	const startDate = starts[0];
	const endDate = dues[dues.length - 1];

	return startDate && endDate && startDate <= endDate ? { startDate, endDate } : null;
}

function weightedAverage(tasks: MetricTask[], getValue: (task: MetricTask) => number): number {
	const total = tasks.reduce((sum, task) => sum + getDuration(task), 0);

	if (total === 0) return 0;

	return Math.round(
		tasks.reduce((sum, task) => sum + getValue(task) * getDuration(task), 0) / total,
	);
}

/** Contract 51: the formulas under Metrics in the contracts. Cancelled tasks are left out. */
export function calculateProjectMetrics(allTasks: MetricTask[], today: string): ProjectMetricsDto {
	const tasks = allTasks.filter((task) => task.status !== TaskStatus.CANCELLED);
	const pp = weightedAverage(tasks, (task) =>
		task.status === TaskStatus.DONE ? 100 : task.progress,
	);
	const planned = weightedAverage(tasks, (task) => getPlannedShare(task, today) * 100);
	const range = getDateRange(tasks);
	const overdue = tasks.filter(
		(task) => task.status !== TaskStatus.DONE && task.dueDate !== null && task.dueDate < today,
	).length;
	let proy: string | null = null;

	if (range && pp > 0) {
		const span = countWorkingDays(toDayNumber(range.startDate), toDayNumber(range.endDate));
		// Whole-number arithmetic: 1 - 0.7 is 0.30000000000000004, which would round up a whole day.
		const spiDivisor = planned === 0 ? pp : planned;
		proy = addWorkingDays(today, Math.ceil((span * (100 - pp) * spiDivisor) / (100 * pp)));
	}

	return {
		pp,
		planned,
		dg: pp - planned,
		spi: planned === 0 ? 1 : Math.round((pp / planned) * 100) / 100,
		proy,
		health: Math.min(100, Math.max(0, 100 - Math.max(0, planned - pp) - 10 * overdue)),
		startDate: range?.startDate ?? null,
		endDate: range?.endDate ?? null,
	};
}

export function getHealthLabel(health: number): HealthLabel {
	if (health >= 80) return 'HEALTHY';

	return health >= 50 ? 'AT RISK' : 'CRITICAL';
}

const isOpen = ({ status }: MetricTask): boolean =>
	status === TaskStatus.TODO || status === TaskStatus.IN_PROGRESS;

function daysUntil(dueDate: string, today: string): number {
	return toDayNumber(dueDate) - toDayNumber(today);
}

function isDueSoon({ dueDate }: MetricTask, today: string): boolean {
	if (!dueDate) return false;

	const days = daysUntil(dueDate, today);

	return days >= 0 && days <= DUE_SOON_DAYS;
}

function isOverdue({ dueDate }: MetricTask, today: string): boolean {
	return dueDate !== null && dueDate < today;
}

function sumHoursLeft(tasks: DashboardTask[]): number {
	const total = tasks.reduce(
		(sum, task) => sum + (task.estimatedHours ?? 0) * (1 - task.progress / 100),
		0,
	);

	return Math.round(total);
}

/** Everyone appears, even with no open work; the Unassigned row appears only when it has tasks. */
function buildWorkload(open: DashboardTask[], members: MemberName[]): WorkloadEntryDto[] {
	const entries = [...members]
		.sort((a, b) => a.fullName.localeCompare(b.fullName))
		.map(({ userId, fullName }): WorkloadEntryDto => {
			const tasks = open.filter((task) => task.assigneeId === userId);

			return { userId, fullName, openTasks: tasks.length, hoursLeft: sumHoursLeft(tasks) };
		});
	const unassigned = open.filter((task) => !task.assigneeId);

	if (unassigned.length === 0) return entries;

	return [
		...entries,
		{
			userId: null,
			fullName: null,
			openTasks: unassigned.length,
			hoursLeft: sumHoursLeft(unassigned),
		},
	];
}

function getAttentionReason(
	task: DashboardTask,
	today: string,
): NeedsAttentionDto['reason'] | null {
	if (isOverdue(task, today)) return 'OVERDUE';
	if (isDueSoon(task, today)) return 'DUE_SOON';

	return task.assigneeId ? null : 'UNASSIGNED';
}

/** Ordered by due date, with undated tasks last, then by task number. */
function buildNeedsAttention(
	open: DashboardTask[],
	today: string,
	members: MemberName[],
): NeedsAttentionDto[] {
	const names = new Map(members.map((member) => [member.userId, member.fullName]));

	return open
		.flatMap((task) => {
			const reason = getAttentionReason(task, today);

			return reason ? [{ task, reason }] : [];
		})
		.sort(
			(a, b) =>
				(a.task.dueDate ?? '9999').localeCompare(b.task.dueDate ?? '9999') ||
				a.task.taskNumber - b.task.taskNumber,
		)
		.map(({ task, reason }) => ({
			id: task.id,
			taskNumber: task.taskNumber,
			title: task.title,
			assigneeName: task.assigneeId ? (names.get(task.assigneeId) ?? null) : null,
			progress: task.progress,
			dueDate: task.dueDate,
			reason,
			daysUntilDue: task.dueDate ? daysUntil(task.dueDate, today) : null,
		}));
}

/** The Metrics section of the contracts. Cancelled tasks are left out of everything. */
export function calculateDashboardMetrics(
	allTasks: DashboardTask[],
	today: string,
	members: MemberName[],
): Omit<DashboardMetricsDto, 'healthLabel'> {
	const tasks = allTasks.filter((task) => task.status !== TaskStatus.CANCELLED);
	const open = tasks.filter(isOpen);
	const countStatus = (status: TaskStatus): number =>
		tasks.filter((task) => task.status === status).length;
	const countPriority = (priority: TaskPriority): number =>
		open.filter((task) => task.priority === priority).length;

	return {
		hasEnoughData: tasks.some((task) => task.startDate && task.dueDate && task.assigneeId),
		overdue: open.filter((task) => isOverdue(task, today)).length,
		dueIn7Days: open.filter((task) => isDueSoon(task, today)).length,
		unassigned: open.filter((task) => !task.assigneeId).length,
		statusCounts: {
			todo: countStatus(TaskStatus.TODO),
			inProgress: countStatus(TaskStatus.IN_PROGRESS),
			done: countStatus(TaskStatus.DONE),
		},
		priorityCounts: {
			high: countPriority(TaskPriority.HIGH),
			medium: countPriority(TaskPriority.MEDIUM),
			low: countPriority(TaskPriority.LOW),
		},
		workload: buildWorkload(open, members),
		needsAttention: buildNeedsAttention(open, today, members),
	};
}

/** The server's calendar date, in its own timezone. */
function formatLocalDate(now: Date): string {
	const month = String(now.getMonth() + 1).padStart(2, '0');
	const day = String(now.getDate()).padStart(2, '0');

	return `${now.getFullYear()}-${month}-${day}`;
}

/** Contract 50: read-only, for project members and administrators. */
@Injectable()
export class MetricsService {
	constructor(
		@InjectRepository(Task) private readonly tasks: Repository<Task>,
		private readonly projects: ProjectsService,
		@Inject(CLOCK) private readonly clock: Clock,
	) {}

	/** Today is the caller's date when given, so a browser and the List agree about overdue tasks. */
	async getProjectMetrics(
		projectId: string,
		actor: Actor,
		today = formatLocalDate(this.clock()),
	): Promise<ProjectMetricsResponseDto> {
		await this.projects.requireAccess(projectId, actor);
		const [tasks, members] = await Promise.all([
			this.tasks.find({
				where: { projectId, status: Not(TaskStatus.CANCELLED) },
				select: {
					id: true,
					taskNumber: true,
					title: true,
					assigneeId: true,
					priority: true,
					estimatedHours: true,
					status: true,
					progress: true,
					startDate: true,
					dueDate: true,
				},
			}),
			this.projects.listMemberNames(projectId),
		]);
		const core: ProjectMetricsDto = calculateProjectMetrics(tasks, today);

		return {
			...core,
			...calculateDashboardMetrics(tasks, today, members),
			healthLabel: getHealthLabel(core.health),
			updatedAt: this.clock().toISOString(),
		};
	}
}
