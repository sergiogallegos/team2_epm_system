import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post, Query } from '@nestjs/common';
import { Actor, Role } from '../common/types';
import { PageDto } from '../common/input.dto';
import { CurrentUser, Roles } from '../auth/auth.decorators';
import { Task } from './task.entity';
import { AssignTaskDto, CreateTaskDto, SetDueDateDto, UpdateTaskStatusDto } from './task.dto';
import { TasksService } from './tasks.service';

/** CRC TasksController; contracts 21–24 plus the project's task list. */
@Controller()
export class TasksController {
	constructor(private readonly tasks: TasksService) {}

	@Post('projects/:projectId/tasks')
	@Roles(Role.ADMIN, Role.PROJECT_MANAGER)
	createTask(
		@Param('projectId', ParseUUIDPipe) id: string,
		@Body() dto: CreateTaskDto,
		@CurrentUser() actor: Actor,
	): Promise<Task> {
		return this.tasks.create(id, dto, actor);
	}

	@Get('projects/:projectId/tasks')
	getTasks(
		@Param('projectId', ParseUUIDPipe) id: string,
		@CurrentUser() actor: Actor,
		@Query() page: PageDto,
	): Promise<Task[]> {
		return this.tasks.findForProject(id, actor, page);
	}

	@Patch('tasks/:id/assignee')
	@Roles(Role.ADMIN, Role.PROJECT_MANAGER)
	assignTask(
		@Param('id', ParseUUIDPipe) id: string,
		@Body() dto: AssignTaskDto,
		@CurrentUser() actor: Actor,
	): Promise<Task> {
		return this.tasks.assign(id, dto.userId, actor);
	}

	@Patch('tasks/:id/due-date')
	@Roles(Role.ADMIN, Role.PROJECT_MANAGER)
	setDueDate(
		@Param('id', ParseUUIDPipe) id: string,
		@Body() dto: SetDueDateDto,
		@CurrentUser() actor: Actor,
	): Promise<Task> {
		return this.tasks.setDueDate(id, dto.dueDate, actor);
	}

	@Patch('tasks/:id/status')
	updateStatus(
		@Param('id', ParseUUIDPipe) id: string,
		@Body() dto: UpdateTaskStatusDto,
		@CurrentUser() actor: Actor,
	): Promise<Task> {
		return this.tasks.updateStatus(id, dto.status, actor);
	}
}
