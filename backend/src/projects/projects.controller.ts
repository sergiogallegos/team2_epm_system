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
import { PageDto } from '../common/input.dto';
import { CurrentUser } from '../auth/auth.decorators';
import { MemberProfile, Project, ProjectSummary } from './project.entity';
import {
	AssignMemberDto,
	CreateProjectDto,
	UpdateMemberRoleDto,
	ProjectMetricsResponseDto,
	ProjectMetricsQueryDto,
	TransferOwnershipDto,
	UpdateProjectDto,
} from './project.dto';
import { MetricsService } from './metrics.service';
import { ProjectsService } from './projects.service';

/** CRC ProjectsController; contracts 12–15, 38, 40, 50, 57–59, 62, 63. The services check project roles. */
@Controller('projects')
export class ProjectsController {
	constructor(
		private readonly projects: ProjectsService,
		private readonly metrics: MetricsService,
	) {}

	@Post()
	createProject(@Body() dto: CreateProjectDto, @CurrentUser() actor: Actor): Promise<Project> {
		return this.projects.create(dto, actor);
	}

	@Patch(':id')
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

	@Get(':id')
	getProject(
		@Param('id', ParseUUIDPipe) id: string,
		@CurrentUser() actor: Actor,
	): Promise<ProjectSummary> {
		return this.projects.findOne(id, actor);
	}

	@Get(':id/metrics')
	getProjectMetrics(
		@Param('id', ParseUUIDPipe) id: string,
		@CurrentUser() actor: Actor,
		@Query() query: ProjectMetricsQueryDto,
	): Promise<ProjectMetricsResponseDto> {
		return this.metrics.getProjectMetrics(id, actor, query.today);
	}

	@Get(':id/members')
	listMembers(
		@Param('id', ParseUUIDPipe) id: string,
		@CurrentUser() actor: Actor,
		@Query() page: PageDto,
	): Promise<MemberProfile[]> {
		return this.projects.listMembers(id, actor, page);
	}

	/**
	 * Contract 19, API only and global administrators only: no screen calls this. It adds a user by
	 * ID without their consent, so it must not gain a UI or accept an email (decision 29).
	 */
	@Post(':id/members')
	addMember(
		@Param('id', ParseUUIDPipe) id: string,
		@Body() dto: AssignMemberDto,
		@CurrentUser() actor: Actor,
	): Promise<void> {
		return this.projects.assignMember(id, dto, actor);
	}

	@Delete(':id')
	@HttpCode(204)
	removeProject(
		@Param('id', ParseUUIDPipe) id: string,
		@CurrentUser() actor: Actor,
	): Promise<void> {
		return this.projects.remove(id, actor);
	}

	@Post(':id/leave')
	@HttpCode(204)
	leaveProject(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() actor: Actor): Promise<void> {
		return this.projects.leave(id, actor);
	}

	@Post(':id/transfer')
	@HttpCode(204)
	transferOwnership(
		@Param('id', ParseUUIDPipe) id: string,
		@Body() dto: TransferOwnershipDto,
		@CurrentUser() actor: Actor,
	): Promise<void> {
		return this.projects.transferOwnership(id, dto.userId, actor);
	}

	@Delete(':id/members/:userId')
	@HttpCode(204)
	removeMember(
		@Param('id', ParseUUIDPipe) id: string,
		@Param('userId', ParseUUIDPipe) userId: string,
		@CurrentUser() actor: Actor,
	): Promise<void> {
		return this.projects.removeMember(id, userId, actor);
	}

	@Patch(':id/members/:userId')
	updateMemberRole(
		@Param('id', ParseUUIDPipe) id: string,
		@Param('userId', ParseUUIDPipe) userId: string,
		@Body() dto: UpdateMemberRoleDto,
		@CurrentUser() actor: Actor,
	): Promise<MemberProfile> {
		return this.projects.updateMemberRole(id, userId, dto.role, actor);
	}
}
