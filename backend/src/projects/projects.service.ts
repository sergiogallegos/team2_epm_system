import { SafeUser } from '../users/user.entity';
import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Actor, Role } from '../common/types';
import { PageDto } from '../common/input.dto';
import { PolicyService } from '../common/policy.service';
import { UsersService } from '../users/users.service';
import { Project, ProjectMember, ProjectSummary } from './project.entity';
import { CreateProjectDto, UpdateProjectDto } from './project.dto';

/** CRC ProjectsService: owns membership; other features ask this service about it. */
@Injectable()
export class ProjectsService {
	constructor(
		@InjectRepository(Project) private readonly projects: Repository<Project>,
		@InjectRepository(ProjectMember) private readonly members: Repository<ProjectMember>,
		private readonly users: UsersService,
		private readonly policy: PolicyService,
	) {}

	/** Eligible assignees: project members only, with safe user profiles. */
	async listMembers(projectId: string, actor: Actor, page: PageDto): Promise<SafeUser[]> {
		await this.findById(projectId);

		if (actor.role === Role.TEAM_MEMBER) await this.requireMember(projectId, actor.userId);

		const members = await this.members.find({
			where: { projectId },
			order: { userId: 'ASC' },
			skip: page.offset,
			take: page.limit,
		});

		return Promise.all(members.map((member) => this.users.findById(member.userId)));
	}

	/** Contract 16. Postcondition: project AND creator membership exist, or neither does. */
	async create(dto: CreateProjectDto, actor: Actor): Promise<Project> {
		this.policy.requireManager(actor);
		await this.users.findById(actor.userId);

		return this.projects.manager.transaction(async (manager) => {
			const project = await manager.save(
				Project,
				manager.create(Project, { ...dto, managerId: actor.userId, status: 'ACTIVE' }),
			);
			await manager.save(ProjectMember, { projectId: project.id, userId: actor.userId });

			return project;
		});
	}

	/** Contract 17. Management roles can edit existing projects, as specified in Part 1. */
	async update(id: string, dto: UpdateProjectDto, actor: Actor): Promise<Project> {
		this.policy.requireManager(actor);
		const project = await this.findById(id);

		return this.projects.save(Object.assign(project, dto));
	}

	/** Contract 18. Even administrators see only their memberships in personal lists. */
	async findAllForUser(userId: string, page = new PageDto()): Promise<ProjectSummary[]> {
		const projects = await this.projects
			.createQueryBuilder('project')
			.innerJoin(ProjectMember, 'member', 'member.project_id = project.id')
			.where('member.user_id = :userId', { userId })
			.orderBy('project.createdAt', 'ASC')
			.addOrderBy('project.id', 'ASC')
			.skip(page.offset)
			.take(page.limit)
			.getMany();
		const counts = await this.countMembers(projects.map((project) => project.id));

		return projects.map((project) => ({ ...project, memberCount: counts.get(project.id) ?? 0 }));
	}

	/** Contract 19. Repeating the same assignment leaves exactly one membership. */
	async assignMember(projectId: string, userId: string, actor: Actor): Promise<void> {
		this.policy.requireManager(actor);
		await this.findById(projectId);
		await this.users.findById(userId);
		await this.members
			.createQueryBuilder()
			.insert()
			.values({ projectId, userId })
			.orIgnore()
			.execute();
	}

	/** Contract 29. Missing project is 404; absent membership is false. */
	async isMember(projectId: string, userId: string): Promise<boolean> {
		await this.findById(projectId);

		return this.members.existsBy({ projectId, userId });
	}

	/** Supporting lookup used by the task creation precondition. */
	async findById(id: string): Promise<Project> {
		const project = await this.projects.findOneBy({ id });

		if (!project) throw new NotFoundException('Project not found.');

		return project;
	}

	/** Supporting read rule for the project's task list. */
	async requireMember(projectId: string, userId: string): Promise<void> {
		if (!(await this.isMember(projectId, userId)))
			throw new ForbiddenException('Project membership is required.');
	}

	/** One grouped query keeps project lists from issuing a count per project. */
	private async countMembers(projectIds: string[]): Promise<Map<string, number>> {
		if (projectIds.length === 0) return new Map();

		const rows = await this.members
			.createQueryBuilder('member')
			.select('member.projectId', 'projectId')
			.addSelect('COUNT(*)', 'count')
			.where('member.projectId IN (:...projectIds)', { projectIds })
			.groupBy('member.projectId')
			.getRawMany<{ projectId: string; count: string }>();

		return new Map(rows.map((row) => [row.projectId, Number(row.count)]));
	}
}
