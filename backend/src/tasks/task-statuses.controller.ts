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
} from '@nestjs/common';
import { CurrentUser } from '../auth/auth.decorators';
import { Actor } from '../common/types';
import { TaskStatusDefinition, TaskStatusWithCount } from '../projects/task-status.entity';
import {
	CreateTaskStatusDto,
	MoveTaskStatusDto,
	UpdateTaskStatusDefinitionDto,
} from './task-status.dto';
import { TaskStatusesService } from './task-statuses.service';

/** HTTP adapter for contracts 44–47. TaskStatusesService checks project roles. */
@Controller()
export class TaskStatusesController {
	constructor(private readonly statuses: TaskStatusesService) {}

	@Get('projects/:projectId/task-statuses')
	getStatuses(
		@Param('projectId', ParseUUIDPipe) projectId: string,
		@CurrentUser() actor: Actor,
	): Promise<TaskStatusWithCount[]> {
		return this.statuses.findForProject(projectId, actor);
	}

	@Post('projects/:projectId/task-statuses')
	createStatus(
		@Param('projectId', ParseUUIDPipe) projectId: string,
		@Body() dto: CreateTaskStatusDto,
		@CurrentUser() actor: Actor,
	): Promise<TaskStatusDefinition> {
		return this.statuses.create(projectId, dto, actor);
	}

	@Patch('task-statuses/:id')
	updateStatus(
		@Param('id', ParseUUIDPipe) id: string,
		@Body() dto: UpdateTaskStatusDefinitionDto,
		@CurrentUser() actor: Actor,
	): Promise<TaskStatusDefinition> {
		return this.statuses.update(id, dto, actor);
	}

	@Patch('task-statuses/:id/position')
	moveStatus(
		@Param('id', ParseUUIDPipe) id: string,
		@Body() dto: MoveTaskStatusDto,
		@CurrentUser() actor: Actor,
	): Promise<TaskStatusDefinition> {
		return this.statuses.move(id, dto, actor);
	}

	@Delete('task-statuses/:id')
	@HttpCode(204)
	deleteStatus(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() actor: Actor): Promise<void> {
		return this.statuses.remove(id, actor);
	}
}
