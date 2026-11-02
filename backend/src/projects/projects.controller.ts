import { SafeUser } from '../users/user.entity';
import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post, Query } from '@nestjs/common';
import { Actor, Role } from '../common/types';
import { PageDto } from '../common/input.dto';
import { CurrentUser, Roles } from '../auth/auth.decorators';
import { Project, ProjectSummary } from './project.entity';
import { AssignMemberDto, CreateProjectDto, UpdateProjectDto } from './project.dto';
import { ProjectsService } from './projects.service';

/** CRC ProjectsController; contracts 12–15. */
@Controller('projects')
export class ProjectsController {
	constructor(private readonly projects: ProjectsService) {}

	@Post()
	@Roles(Role.ADMIN, Role.PROJECT_MANAGER)
	createProject(@Body() dto: CreateProjectDto, @CurrentUser() actor: Actor): Promise<Project> {
		return this.projects.create(dto, actor);
	}

	@Patch(':id')
	@Roles(Role.ADMIN, Role.PROJECT_MANAGER)
	updateProject(
		@Param('id', ParseUUIDPipe) id: string,
		@Body() dto: UpdateProjectDto,
		@CurrentUser() actor: Actor,
	): Promise<Project> {
		return this.projects.update(id, dto, actor);
	}

	@Get() getProjects(
		@CurrentUser() actor: Actor,
		@Query() page: PageDto,
	): Promise<ProjectSummary[]> {
		return this.projects.findAllForUser(actor.userId, page);
	}

	@Get(':id/members')
	listMembers(
		@Param('id', ParseUUIDPipe) id: string,
		@CurrentUser() actor: Actor,
		@Query() page: PageDto,
	): Promise<SafeUser[]> {
		return this.projects.listMembers(id, actor, page);
	}

	@Post(':id/members')
	@Roles(Role.ADMIN, Role.PROJECT_MANAGER)
	addMember(
		@Param('id', ParseUUIDPipe) id: string,
		@Body() dto: AssignMemberDto,
		@CurrentUser() actor: Actor,
	): Promise<void> {
		return this.projects.assignMember(id, dto.userId, actor);
	}
}
