import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';
import { definedFields } from '../common/input.dto';
import { Actor, TaskStatus } from '../common/types';
import { ProjectsService } from '../projects/projects.service';
import { TaskStatusDefinition, TaskStatusWithCount } from '../projects/task-status.entity';
import {
	CreateTaskStatusDto,
	MoveTaskStatusDto,
	UpdateTaskStatusDefinitionDto,
} from './task-status.dto';
import {
	getDefaultError,
	getDeleteError,
	getStatusChangeError,
	pickFirstInCategory,
	pickNeighbor,
	sortStatuses,
} from './task-status.rules';
import { Task } from './task.entity';
import { nextProgress } from './task.rules';

/** Contracts 44–47. Tasks can follow a status here because Tasks depends on Projects. */
@Injectable()
export class TaskStatusesService {
	constructor(
		@InjectRepository(TaskStatusDefinition)
		private readonly statuses: Repository<TaskStatusDefinition>,
		private readonly projects: ProjectsService,
	) {}

	/** Contract 44. Members read it too, as tasks show their status. Counts warn before deleting. */
	async findForProject(projectId: string, actor: Actor): Promise<TaskStatusWithCount[]> {
		await this.projects.requireAccess(projectId, actor);
		const statuses = await this.statuses.findBy({ projectId });
		const rows = await this.statuses.manager
			.createQueryBuilder(Task, 'task')
			.select('task.status_id', 'statusId')
			.addSelect('COUNT(*)', 'count')
			.where('task.project_id = :projectId', { projectId })
			.groupBy('task.status_id')
			.getRawMany<{ statusId: string; count: string }>();
		const counts = new Map(rows.map((row) => [row.statusId, Number(row.count)]));

		return sortStatuses(statuses).map((status) => ({
			...status,
			taskCount: counts.get(status.id) ?? 0,
		}));
	}

	/** Contract 45. A new status goes to the end of its category. */
	async create(
		projectId: string,
		dto: CreateTaskStatusDto,
		actor: Actor,
	): Promise<TaskStatusDefinition> {
		await this.projects.requireManagement(projectId, actor);

		return this.statuses.manager.transaction(async (manager) => {
			await this.projects.requireWritable(projectId, manager);
			const existing = await this.lockProjectStatuses(manager, projectId);
			const position = Math.max(-1, ...existing.map((status) => status.position)) + 1;

			return manager.save(manager.create(TaskStatusDefinition, { ...dto, projectId, position }));
		});
	}

	/** Contract 46. A category change moves its tasks and their progress atomically. */
	async update(
		id: string,
		dto: UpdateTaskStatusDefinitionDto,
		actor: Actor,
	): Promise<TaskStatusDefinition> {
		const { projectId } = await this.requireManagedStatus(id, actor);

		return this.statuses.manager.transaction(async (manager) => {
			await this.projects.requireWritable(projectId, manager);
			const all = await this.lockProjectStatuses(manager, projectId);
			const status = this.requireLocked(all, id);
			const category = dto.category ?? status.category;
			const error =
				getStatusChangeError(status, all, dto) ||
				(dto.isDefault ? getDefaultError(category) : null);

			if (error) throw new BadRequestException(error);

			const changes = definedFields(dto);

			if (dto.isDefault) {
				await this.clearDefault(manager, projectId);
				changes.isActive = true;
			}

			await manager.update(TaskStatusDefinition, { id }, changes);

			if (category !== status.category)
				await this.applyCategoryProgress(manager, id, status.category, category);

			return manager.findOneByOrFail(TaskStatusDefinition, { id });
		});
	}

	/** Contract 46. Swaps with the neighbor in the same category; at the end it changes nothing. */
	async move(id: string, dto: MoveTaskStatusDto, actor: Actor): Promise<TaskStatusDefinition> {
		const { projectId } = await this.requireManagedStatus(id, actor);

		return this.statuses.manager.transaction(async (manager) => {
			await this.projects.requireWritable(projectId, manager);
			const all = await this.lockProjectStatuses(manager, projectId);
			const status = this.requireLocked(all, id);
			const neighbor = pickNeighbor(all, status, dto.direction);

			if (!neighbor) return status;

			await manager.update(TaskStatusDefinition, { id }, { position: neighbor.position });
			await manager.update(
				TaskStatusDefinition,
				{ id: neighbor.id },
				{ position: status.position },
			);

			return manager.findOneByOrFail(TaskStatusDefinition, { id });
		});
	}

	/** Contract 47. Its tasks, and tasks that would restore to it, move to the same category. */
	async remove(id: string, actor: Actor): Promise<void> {
		const { projectId } = await this.requireManagedStatus(id, actor);

		await this.statuses.manager.transaction(async (manager) => {
			await this.projects.requireWritable(projectId, manager);
			const all = await this.lockProjectStatuses(manager, projectId);
			const status = this.requireLocked(all, id);
			const error = getDeleteError(status, all);

			if (error) throw new BadRequestException(error);

			const replacement = pickFirstInCategory(all, status.category, id);

			if (!replacement) throw new BadRequestException('No replacement status is available.');

			await manager.update(Task, { statusId: id }, { statusId: replacement.id });
			await manager.update(Task, { prevStatusId: id }, { prevStatusId: replacement.id });
			await manager.delete(TaskStatusDefinition, { id });
		});
	}

	private async requireManagedStatus(id: string, actor: Actor): Promise<TaskStatusDefinition> {
		const status = await this.statuses.findOneBy({ id });

		if (!status) throw new NotFoundException('Task status not found.');

		await this.projects.requireManagement(status.projectId, actor);

		return status;
	}

	/** Locking the project's statuses serializes changes, so two edits cannot break the rules. */
	private lockProjectStatuses(
		manager: EntityManager,
		projectId: string,
	): Promise<TaskStatusDefinition[]> {
		return manager.find(TaskStatusDefinition, {
			where: { projectId },
			lock: { mode: 'pessimistic_write' },
		});
	}

	private requireLocked(all: TaskStatusDefinition[], id: string): TaskStatusDefinition {
		const status = all.find((item) => item.id === id);

		if (!status) throw new NotFoundException('Task status not found.');

		return status;
	}

	/** The partial unique index allows one default, so the old one clears before the new one. */
	private async clearDefault(manager: EntityManager, projectId: string): Promise<void> {
		await manager.update(
			TaskStatusDefinition,
			{ projectId, isDefault: true },
			{ isDefault: false },
		);
	}

	private async applyCategoryProgress(
		manager: EntityManager,
		statusId: string,
		previous: TaskStatus,
		next: TaskStatus,
	): Promise<void> {
		const tasks = await manager.findBy(Task, { statusId });

		for (const task of tasks)
			await manager.update(
				Task,
				{ id: task.id },
				{ progress: nextProgress(task.progress, previous, next) },
			);
	}
}
