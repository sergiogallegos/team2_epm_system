import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, Repository, SelectQueryBuilder } from 'typeorm';
import { Actor, Summary, TaskStatus } from '../common/types';
import { definedFields, PageDto } from '../common/input.dto';
import { PolicyService } from '../common/policy.service';
import { ProjectsService } from '../projects/projects.service';
import { User } from '../users/user.entity';
import { UsersService } from '../users/users.service';
import { OpenTaskCount, Task } from './task.entity';
import {
	CreateTaskDto,
	TaskListQueryDto,
	TaskSortField,
	UNASSIGNED_FILTER,
	UpdateTaskDto,
} from './task.dto';
import { isDateOrderValid, nextProgress, requiresProjectManagement } from './task.rules';

/** Fixed expressions, so a request can only choose among them. */
const SORT_EXPRESSIONS: Record<TaskSortField, string> = {
	number: 'task.taskNumber',
	title: 'LOWER(task.title)',
	assignee: 'LOWER(assignee.fullName)',
	status: `CASE task.status WHEN 'TODO' THEN 0 WHEN 'IN_PROGRESS' THEN 1 ELSE 2 END`,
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

	/** Contract 25. Number and task are written together, or neither is. */
	async create(projectId: string, dto: CreateTaskDto, actor: Actor): Promise<Task> {
		await this.projects.requireManagement(projectId, actor);

		if (dto.assigneeId) await this.requireAssignee(projectId, dto.assigneeId);

		return this.tasks.manager.transaction(async (manager) => {
			const taskNumber = await this.projects.allocateTaskNumber(projectId, manager);

			return manager.save(
				manager.create(Task, { ...dto, projectId, taskNumber, status: TaskStatus.TODO }),
			);
		});
	}

	/** Contract 26. Failed membership checks leave the old assignee unchanged. */
	async assign(taskId: string, userId: string, actor: Actor): Promise<Task> {
		const task = await this.findById(taskId);
		await this.projects.requireManagement(task.projectId, actor);
		await this.requireAssignee(task.projectId, userId);
		await this.tasks.update(taskId, { assigneeId: userId });

		return this.findById(taskId);
	}

	/** Contract 27. Only the due date changes; concurrent status edits are preserved. */
	async setDueDate(taskId: string, dueDate: string, actor: Actor): Promise<Task> {
		const task = await this.findById(taskId);
		await this.projects.requireManagement(task.projectId, actor);
		this.requireDateOrder(task.startDate, dueDate);
		await this.tasks.update(taskId, { dueDate });

		return this.findById(taskId);
	}

	/** Contract 28. Any status may follow any other; progress follows contract 49. */
	async updateStatus(taskId: string, status: TaskStatus, actor: Actor): Promise<Task> {
		if (!Object.values(TaskStatus).includes(status))
			throw new BadRequestException('Invalid task status.');

		return this.update(taskId, { status }, actor);
	}

	/** Contract 41. The lock stops authorization racing with reassignment. */
	update(taskId: string, dto: UpdateTaskDto, actor: Actor): Promise<Task> {
		return this.tasks.manager.transaction(async (manager) => {
			const task = await manager.findOne(Task, {
				where: { id: taskId },
				lock: { mode: 'pessimistic_write' },
			});

			if (!task) throw new NotFoundException('Task not found.');

			await this.requireUpdate(task, dto, actor);

			return manager.save(Object.assign(task, this.resolveChanges(task, dto)));
		});
	}

	/** Contract 42. The project's counter is untouched, so this number is never reused. */
	async remove(taskId: string, actor: Actor): Promise<void> {
		const task = await this.findById(taskId);
		await this.projects.requireManagement(task.projectId, actor);
		await this.tasks.delete(taskId);
	}

	/** Contract 30. Only the requested user's assigned tasks are returned, due dates first. */
	findAssignedTo(userId: string, page = new PageDto()): Promise<Task[]> {
		return this.tasks
			.createQueryBuilder('task')
			.where('task.assignee_id = :userId', { userId })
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
			.groupBy('task.status')
			.getRawMany<{ status: TaskStatus; count: string }>();
		const result: Summary = { todo: 0, inProgress: 0, done: 0 };
		const keys = {
			[TaskStatus.TODO]: 'todo',
			[TaskStatus.IN_PROGRESS]: 'inProgress',
			[TaskStatus.DONE]: 'done',
		} as const;

		for (const row of counts) result[keys[row.status]] = Number(row.count);

		return result;
	}

	/** Contract 43. Members and administrators can search, filter, and sort a project's tasks. */
	async findForProject(projectId: string, actor: Actor, query: TaskListQueryDto): Promise<Task[]> {
		await this.projects.requireAccess(projectId, actor);
		const builder = this.tasks
			.createQueryBuilder('task')
			.leftJoin(User, 'assignee', 'assignee.id = task.assignee_id')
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
			.andWhere('task.status <> :done', { done: TaskStatus.DONE })
			.groupBy('task.assignee_id')
			.getRawMany<{ assigneeId: string | null; count: string }>();

		return rows.map((row) => ({ assigneeId: row.assigneeId, count: Number(row.count) }));
	}

	private applyFilters(builder: SelectQueryBuilder<Task>, query: TaskListQueryDto): void {
		if (query.search?.trim()) {
			const search = `%${query.search.trim().replace(/[\\%_]/g, '\\$&')}%`;
			builder.andWhere(`task.title ILIKE :search ESCAPE '\\'`, { search });
		}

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

	private async requireUpdate(task: Task, dto: UpdateTaskDto, actor: Actor): Promise<void> {
		const projectRole = await this.projects.findRole(task.projectId, actor.userId);

		if (requiresProjectManagement(dto)) this.policy.requireProjectManagement(actor, projectRole);
		else this.policy.requireTaskEditor(actor, projectRole, task.assigneeId);

		if (dto.assigneeId) await this.requireAssignee(task.projectId, dto.assigneeId);

		this.requireDateOrder(
			dto.startDate === undefined ? task.startDate : dto.startDate,
			dto.dueDate === undefined ? task.dueDate : dto.dueDate,
		);
	}

	/** An explicit progress wins, so undo can restore the previous value exactly. */
	private resolveChanges(task: Task, dto: UpdateTaskDto): UpdateTaskDto {
		const changes = definedFields(dto);
		const isStatusChange = dto.status !== undefined && dto.status !== task.status;

		if (!isStatusChange || dto.progress !== undefined) return changes;

		return {
			...changes,
			progress: nextProgress(task.progress, task.status, dto.status as TaskStatus),
		};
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
