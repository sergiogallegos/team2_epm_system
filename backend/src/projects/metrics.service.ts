import { Inject, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';
import { Actor, TaskStatus } from '../common/types';
import { Task } from '../tasks/task.entity';
import { ProjectMetricsDto } from './project.dto';
import { ProjectsService } from './projects.service';

export const CLOCK = Symbol('CLOCK');
export type Clock = () => Date;

export type MetricTask = Pick<Task, 'status' | 'progress' | 'startDate' | 'dueDate'>;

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
	): Promise<ProjectMetricsDto> {
		await this.projects.requireAccess(projectId, actor);
		const tasks = await this.tasks.find({
			where: { projectId, status: Not(TaskStatus.CANCELLED) },
			select: { status: true, progress: true, startDate: true, dueDate: true },
		});

		return calculateProjectMetrics(tasks, today);
	}
}
