import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Actor, Summary, TaskStatus } from '../common/types';
import { PageDto } from '../common/input.dto';
import { PolicyService } from '../common/policy.service';
import { ProjectsService } from '../projects/projects.service';
import { UsersService } from '../users/users.service';
import { Task } from './task.entity';
import { CreateTaskDto } from './task.dto';

/** CRC TasksService: enforces contracts before changing persistent state. */
@Injectable()
export class TasksService {
	constructor(
		@InjectRepository(Task) private readonly tasks: Repository<Task>,
		private readonly projects: ProjectsService,
		private readonly users: UsersService,
		private readonly policy: PolicyService,
	) {}

	/** Contract 25. Preconditions: existing project, project management, eligible assignee. */
	async create(projectId: string, dto: CreateTaskDto, actor: Actor): Promise<Task> {
		await this.projects.requireManagement(projectId, actor);

		if (dto.assigneeId) await this.requireAssignee(projectId, dto.assigneeId);

		return this.tasks.save(this.tasks.create({ ...dto, projectId, status: TaskStatus.TODO }));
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
		await this.tasks.update(taskId, { dueDate });

		return this.findById(taskId);
	}

	/** Contract 28. All three statuses are valid; the SDD defines no transition ordering. */
	async updateStatus(taskId: string, status: TaskStatus, actor: Actor): Promise<Task> {
		if (!Object.values(TaskStatus).includes(status))
			throw new BadRequestException('Invalid task status.');

		// Lock while checking the assignee so reassignment cannot race with authorization.
		return this.tasks.manager.transaction(async (manager) => {
			const task = await manager.findOne(Task, {
				where: { id: taskId },
				lock: { mode: 'pessimistic_write' },
			});

			if (!task) throw new NotFoundException('Task not found.');

			const projectRole = await this.projects.findRole(task.projectId, actor.userId);
			this.policy.requireTaskEditor(actor, projectRole, task.assigneeId);
			task.status = status;

			return manager.save(task);
		});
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

	/** Supporting endpoint: members and administrators can read a project's tasks. */
	async findForProject(projectId: string, actor: Actor, page: PageDto): Promise<Task[]> {
		await this.projects.requireAccess(projectId, actor);

		return this.tasks.find({
			where: { projectId },
			order: { createdAt: 'ASC', id: 'ASC' },
			skip: page.offset,
			take: page.limit,
		});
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
