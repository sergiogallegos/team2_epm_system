import {
	Body,
	Controller,
	Delete,
	Get,
	HttpCode,
	Param,
	ParseUUIDPipe,
	Patch,
	Post,
	Query,
} from '@nestjs/common';
import { Actor } from '../common/types';
import { CurrentUser } from '../auth/auth.decorators';
import { OpenTaskCount, Task } from './task.entity';
import {
	AssignTaskDto,
	CreateTaskDto,
	SetDueDateDto,
	TaskCountQueryDto,
	TaskListQueryDto,
	UpdateTaskDto,
	UpdateTaskStatusDto,
} from './task.dto';
import { TasksService } from './tasks.service';

/** CRC TasksController; contracts 21–24, 41–43, 48, and 64. TasksService checks project roles. */
@Controller()
export class TasksController {
	constructor(private readonly tasks: TasksService) {}

	@Post('projects/:projectId/tasks')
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
		@Query() query: TaskListQueryDto,
	): Promise<Task[]> {
		return this.tasks.findForProject(id, actor, query);
	}

	@Get('projects/:projectId/open-task-counts')
	getOpenTaskCounts(
		@Param('projectId', ParseUUIDPipe) id: string,
		@CurrentUser() actor: Actor,
	): Promise<OpenTaskCount[]> {
		return this.tasks.countOpenByAssignee(id, actor);
	}

	@Get('projects/:projectId/task-counts')
	getTaskCounts(
		@Param('projectId', ParseUUIDPipe) id: string,
		@CurrentUser() actor: Actor,
		@Query() query: TaskCountQueryDto,
	): Promise<OpenTaskCount[]> {
		return this.tasks.countByAssignee(id, actor, query);
	}

	@Patch('tasks/:id')
	updateTask(
		@Param('id', ParseUUIDPipe) id: string,
		@Body() dto: UpdateTaskDto,
		@CurrentUser() actor: Actor,
	): Promise<Task> {
		return this.tasks.update(id, dto, actor);
	}

	@Delete('tasks/:id')
	@HttpCode(204)
	deleteTask(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() actor: Actor): Promise<void> {
		return this.tasks.remove(id, actor);
	}

	@Post('tasks/:id/cancel')
	@HttpCode(200)
	cancelTask(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() actor: Actor): Promise<Task> {
		return this.tasks.cancel(id, actor);
	}

	@Post('tasks/:id/restore')
	@HttpCode(200)
	restoreTask(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() actor: Actor): Promise<Task> {
		return this.tasks.restore(id, actor);
	}

	@Patch('tasks/:id/assignee')
	assignTask(
		@Param('id', ParseUUIDPipe) id: string,
		@Body() dto: AssignTaskDto,
		@CurrentUser() actor: Actor,
	): Promise<Task> {
		return this.tasks.assign(id, dto.userId, actor);
	}

	@Patch('tasks/:id/due-date')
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
