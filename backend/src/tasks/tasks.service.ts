import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, EntityManager, Repository, SelectQueryBuilder } from 'typeorm';
import { Actor, Summary, TaskStatus } from '../common/types';
import { definedFields, PageDto } from '../common/input.dto';
import { PolicyService } from '../common/policy.service';
import { ProjectsService } from '../projects/projects.service';
import { TaskStatusDefinition } from '../projects/task-status.entity';
import { User } from '../users/user.entity';
import { UsersService } from '../users/users.service';
import { OpenTaskCount, Task } from './task.entity';
import {
	CreateTaskDto,
	TaskCountQueryDto,
	TaskListQueryDto,
	TaskSortField,
	UNASSIGNED_FILTER,
	UpdateTaskDto,
} from './task.dto';
import { pickFirstInCategory } from './task-status.rules';
import {
	getStatusChanges,
	isDateOrderValid,
	nextProgress,
	parseTaskNumberSearch,
} from './task.rules';

/** Fixed expressions, so a request can only choose among them. */
const SORT_EXPRESSIONS: Record<TaskSortField, string> = {
	number: 'task.taskNumber',
	title: 'LOWER(task.title)',
	assignee: `LOWER(assignee.first_name || ' ' || assignee.last_name)`,
	status: `CASE task.status WHEN 'TODO' THEN 0 WHEN 'IN_PROGRESS' THEN 1 WHEN 'DONE' THEN 2 ELSE 3 END * 100000 + definition.position`,
	startDate: 'task.startDate',
	dueDate: 'task.dueDate',
	duration: `CASE WHEN task.start_date IS NULL OR task.due_date IS NULL THEN NULL ELSE (
		SELECT COUNT(*) FROM generate_series(
			CAST(task.start_date AS timestamp), CAST(task.due_date AS timestamp), interval '1 day'
		) AS day WHERE EXTRACT(ISODOW FROM day) < 6
	) END`,
	progress: 'task.progress',
};

/** CRC TasksService: enforces contracts before changing persistent state. */
@Injectable()
export class TasksService {
	constructor(
		@InjectRepository(Task) private readonly tasks: Repository<Task>,
		private readonly projects: ProjectsService,
		private readonly users: UsersService,
		private readonly policy: PolicyService,
	) {}

	/** Contract 25. Uses the chosen or default status; number and task save together or not at all. */
	async create(projectId: string, dto: CreateTaskDto, actor: Actor): Promise<Task> {
		await this.projects.requireAccess(projectId, actor);

		if (dto.assigneeId) await this.requireAssignee(projectId, dto.assigneeId);

		return this.tasks.manager.transaction(async (manager) => {
			const initial = await this.resolveInitialStatus(manager, projectId, dto.statusId);
			// After the counter's row lock: taking a shared lock first could deadlock two creators.
			const taskNumber = await this.projects.allocateTaskNumber(projectId, manager);
			await this.projects.requireWritable(projectId, manager);

			return manager.save(
				manager.create(Task, {
					...dto,
					projectId,
					taskNumber,
					status: initial.category,
					statusId: initial.id,
					progress: nextProgress(0, TaskStatus.TODO, initial.category),
				}),
			);
		});
	}

	/** Contract 26. Failed membership checks leave the old assignee unchanged. */
	assign(taskId: string, userId: string, actor: Actor): Promise<Task> {
		return this.tasks.manager.transaction(async (manager) => {
			const task = await this.lockTask(manager, taskId);
			await this.projects.requireAccess(task.projectId, actor);
			await this.projects.requireWritable(task.projectId, manager);
			await this.requireAssignee(task.projectId, userId);

			return manager.save(Object.assign(task, { assigneeId: userId }));
		});
	}

	/** Contract 27. Only the due date changes; the lock preserves concurrent status edits. */
	setDueDate(taskId: string, dueDate: string, actor: Actor): Promise<Task> {
		return this.tasks.manager.transaction(async (manager) => {
			const task = await this.lockTask(manager, taskId);
			await this.projects.requireAccess(task.projectId, actor);
			await this.projects.requireWritable(task.projectId, manager);
			this.requireDateOrder(task.startDate, dueDate);

			return manager.save(Object.assign(task, { dueDate }));
		});
	}

	/** Contract 28. A category picks its first active status; progress follows contract 49. */
	async updateStatus(taskId: string, status: TaskStatus, actor: Actor): Promise<Task> {
		if (!Object.values(TaskStatus).includes(status))
			throw new BadRequestException('Invalid task status.');

		return this.update(taskId, { status }, actor);
	}

	/** Contract 41. The lock stops authorization racing with reassignment. */
	update(taskId: string, dto: UpdateTaskDto, actor: Actor): Promise<Task> {
		return this.tasks.manager.transaction(async (manager) => {
			const task = await this.lockTask(manager, taskId);
			const target = await this.resolveStatusTarget(manager, task, dto);
			await this.requireUpdate(task, dto, actor);
			await this.projects.requireWritable(task.projectId, manager);

			return manager.save(Object.assign(task, this.resolveChanges(task, dto, target)));
		});
	}

	/** Contract 48. Cancelling an already cancelled task changes nothing. */
	cancel(taskId: string, actor: Actor): Promise<Task> {
		return this.update(taskId, { status: TaskStatus.CANCELLED }, actor);
	}

	/** Contract 48. Returns to the previous status, or the first To Do status if it is gone. */
	restore(taskId: string, actor: Actor): Promise<Task> {
		return this.tasks.manager.transaction(async (manager) => {
			const task = await this.lockTask(manager, taskId);
			await this.projects.requireAccess(task.projectId, actor);
			await this.projects.requireWritable(task.projectId, manager);

			if (task.status !== TaskStatus.CANCELLED) return task;

			const statuses = await manager.findBy(TaskStatusDefinition, { projectId: task.projectId });
			const target =
				statuses.find((status) => status.id === task.prevStatusId) ??
				pickFirstInCategory(statuses, TaskStatus.TODO);

			if (!target) throw new BadRequestException('No status is available to restore to.');

			return manager.save(Object.assign(task, getStatusChanges(task, target)));
		});
	}

	/** Contract 42. The project's counter is untouched, so this number is never reused. */
	async remove(taskId: string, actor: Actor): Promise<void> {
		const task = await this.findById(taskId);
		await this.projects.requireManagement(task.projectId, actor);
		await this.tasks.manager.transaction(async (manager) => {
			await this.projects.requireWritable(task.projectId, manager);
			await manager.delete(Task, { id: taskId });
		});
	}

	/** Contract 30. Only the requested user's assigned tasks are returned, due dates first. */
	findAssignedTo(userId: string, page = new PageDto()): Promise<Task[]> {
		return this.tasks
			.createQueryBuilder('task')
			.where('task.assignee_id = :userId', { userId })
			.andWhere('task.status <> :cancelled', { cancelled: TaskStatus.CANCELLED })
			.orderBy('task.due_date', 'ASC', 'NULLS LAST')
			.addOrderBy('task.id', 'ASC')
			.skip(page.offset)
			.take(page.limit)
			.getMany();
	}

	/** Contract 31. Counts cover all assigned tasks, independent of list pagination. */
	async countByStatus(userId: string): Promise<Summary> {
		const counts = await this.tasks
			.createQueryBuilder('task')
			.select('task.status', 'status')
			.addSelect('COUNT(*)', 'count')
			.where('task.assignee_id = :userId', { userId })
			.andWhere('task.status <> :cancelled', { cancelled: TaskStatus.CANCELLED })
			.groupBy('task.status')
			.getRawMany<{ status: TaskStatus; count: string }>();
		const result: Summary = { todo: 0, inProgress: 0, done: 0 };
		const keys: Partial<Record<TaskStatus, keyof Summary>> = {
			[TaskStatus.TODO]: 'todo',
			[TaskStatus.IN_PROGRESS]: 'inProgress',
			[TaskStatus.DONE]: 'done',
		};

		for (const row of counts) {
			const key = keys[row.status];

			if (key) result[key] = Number(row.count);
		}

		return result;
	}

	/** Contract 43. Members and administrators can search, filter, and sort a project's tasks. */
	async findForProject(projectId: string, actor: Actor, query: TaskListQueryDto): Promise<Task[]> {
		await this.projects.requireAccess(projectId, actor);
		const builder = this.tasks
			.createQueryBuilder('task')
			.leftJoin(User, 'assignee', 'assignee.id = task.assignee_id')
			.leftJoin(TaskStatusDefinition, 'definition', 'definition.id = task.status_id')
			.where('task.project_id = :projectId', { projectId });
		this.applyFilters(builder, query);

		const sort = query.sort ?? 'number';
		builder.orderBy(
			SORT_EXPRESSIONS[sort],
			query.direction === 'desc' ? 'DESC' : 'ASC',
			'NULLS LAST',
		);

		// Equal values keep #N order. TypeORM keys order entries, so number must not be added twice.
		if (sort !== 'number') builder.addOrderBy('task.taskNumber', 'ASC');

		return builder.offset(query.offset).limit(query.limit).getMany();
	}

	/** Contract 64. Open tasks per assignee; a null assignee counts the unassigned ones. */
	async countOpenByAssignee(projectId: string, actor: Actor): Promise<OpenTaskCount[]> {
		await this.projects.requireAccess(projectId, actor);
		const rows = await this.tasks
			.createQueryBuilder('task')
			.select('task.assignee_id', 'assigneeId')
			.addSelect('COUNT(*)', 'count')
			.where('task.project_id = :projectId', { projectId })
			.andWhere('task.status NOT IN (:...closed)', {
				closed: [TaskStatus.DONE, TaskStatus.CANCELLED],
			})
			.groupBy('task.assignee_id')
			.getRawMany<{ assigneeId: string | null; count: string }>();

		return rows.map((row) => ({ assigneeId: row.assigneeId, count: Number(row.count) }));
	}

	/**
	 * Contract 65. Every task per assignee, as the List and Board show them, so the member filter's
	 * counts match the rows. Search and member filters don't apply; a null assignee is unassigned.
	 */
	async countByAssignee(
		projectId: string,
		actor: Actor,
		query: TaskCountQueryDto,
	): Promise<OpenTaskCount[]> {
		await this.projects.requireAccess(projectId, actor);
		const builder = this.tasks
			.createQueryBuilder('task')
			.select('task.assignee_id', 'assigneeId')
			.addSelect('COUNT(*)', 'count')
			.where('task.project_id = :projectId', { projectId })
			.groupBy('task.assignee_id');

		if (!query.includeCancelled)
			builder.andWhere('task.status <> :cancelled', { cancelled: TaskStatus.CANCELLED });

		const rows = await builder.getRawMany<{ assigneeId: string | null; count: string }>();

		return rows.map((row) => ({ assigneeId: row.assigneeId, count: Number(row.count) }));
	}

	private applyFilters(builder: SelectQueryBuilder<Task>, query: TaskListQueryDto): void {
		if (!query.includeCancelled)
			builder.andWhere('task.status <> :cancelled', { cancelled: TaskStatus.CANCELLED });

		if (query.search?.trim()) this.applySearch(builder, query.search.trim());

		if (!query.assignees?.length) return;

		const assigneeIds = query.assignees.filter((value) => value !== UNASSIGNED_FILTER);
		const includesUnassigned = assigneeIds.length < query.assignees.length;
		builder.andWhere(
			new Brackets((filter) => {
				filter.where('task.assignee_id IN (:...assigneeIds)', {
					assigneeIds: assigneeIds.length ? assigneeIds : [null],
				});

				if (includesUnassigned) filter.orWhere('task.assignee_id IS NULL');
			}),
		);
	}

	/** Matches the title, or the task number for a search such as 12 or #12. */
	private applySearch(builder: SelectQueryBuilder<Task>, search: string): void {
		const pattern = `%${search.replace(/[\\%_]/g, '\\$&')}%`;
		const taskNumber = parseTaskNumberSearch(search);
		builder.andWhere(
			new Brackets((filter) => {
				filter.where(`task.title ILIKE :pattern ESCAPE '\\'`, { pattern });

				if (taskNumber !== null) filter.orWhere('task.task_number = :taskNumber', { taskNumber });
			}),
		);
	}

	private async resolveInitialStatus(
		manager: EntityManager,
		projectId: string,
		statusId: string | undefined,
	): Promise<TaskStatusDefinition> {
		if (!statusId)
			return manager.findOneByOrFail(TaskStatusDefinition, { projectId, isDefault: true });

		const status = await manager.findOneBy(TaskStatusDefinition, { id: statusId, projectId });

		if (!status?.isActive || status.category === TaskStatus.CANCELLED)
			throw new BadRequestException('A task cannot start in that status.');

		return status;
	}

	private async lockTask(manager: EntityManager, taskId: string): Promise<Task> {
		const task = await manager.findOne(Task, {
			where: { id: taskId },
			lock: { mode: 'pessimistic_write' },
		});

		if (!task) throw new NotFoundException('Task not found.');

		return task;
	}

	/** The status an update moves to, or null when it does not change status. */
	private async resolveStatusTarget(
		manager: EntityManager,
		task: Task,
		dto: UpdateTaskDto,
	): Promise<TaskStatusDefinition | null> {
		if (dto.status && dto.statusId)
			throw new BadRequestException('Provide either a status or a status ID, not both.');

		if (dto.statusId) return this.requireSelectableStatus(manager, task, dto.statusId);

		if (!dto.status || dto.status === task.status) return null;

		const statuses = await manager.findBy(TaskStatusDefinition, { projectId: task.projectId });

		return pickFirstInCategory(statuses, dto.status) ?? null;
	}

	/** A turned-off status stays on tasks already using it, but cannot be newly chosen. */
	private async requireSelectableStatus(
		manager: EntityManager,
		task: Task,
		statusId: string,
	): Promise<TaskStatusDefinition> {
		const status = await manager.findOneBy(TaskStatusDefinition, {
			id: statusId,
			projectId: task.projectId,
		});

		if (!status) throw new BadRequestException('That status does not belong to this project.');

		if (!status.isActive && status.id !== task.statusId)
			throw new BadRequestException('That status is turned off.');

		return status;
	}

	private async requireUpdate(task: Task, dto: UpdateTaskDto, actor: Actor): Promise<void> {
		// Any member may edit any task, cancelling and restoring included; only delete needs more.
		this.policy.requireProjectAccess(
			actor,
			await this.projects.findRole(task.projectId, actor.userId),
		);

		if (dto.assigneeId) await this.requireAssignee(task.projectId, dto.assigneeId);

		this.requireDateOrder(
			dto.startDate === undefined ? task.startDate : dto.startDate,
			dto.dueDate === undefined ? task.dueDate : dto.dueDate,
		);
	}

	/** An explicit progress wins, so undo can restore the previous value exactly. */
	private resolveChanges(
		task: Task,
		dto: UpdateTaskDto,
		target: TaskStatusDefinition | null,
	): Partial<Task> {
		const changes: Partial<Task> = definedFields(dto) as Partial<Task>;
		delete changes.status;
		delete changes.statusId;

		return target ? { ...getStatusChanges(task, target), ...changes } : changes;
	}

	private requireDateOrder(startDate: string | null, dueDate: string | null): void {
		if (!isDateOrderValid(startDate, dueDate))
			throw new BadRequestException('Due date must be on or after the start date.');
	}

	private async findById(id: string): Promise<Task> {
		const task = await this.tasks.findOneBy({ id });

		if (!task) throw new NotFoundException('Task not found.');

		return task;
	}

	private async requireAssignee(projectId: string, userId: string): Promise<void> {
		await this.users.findById(userId);

		if (!(await this.projects.isMember(projectId, userId)))
			throw new BadRequestException('Assignee must be a project member.');
	}
}
