import {
	BadRequestException,
	ConflictException,
	Injectable,
	NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, In, Repository } from 'typeorm';
import { Actor, ProjectRole, ProjectStatus, Role } from '../common/types';
import { definedFields, PageDto } from '../common/input.dto';
import { PolicyService } from '../common/policy.service';
import { Task } from '../tasks/task.entity';
import { UsersService } from '../users/users.service';
import { MemberProfile, Project, ProjectMember, ProjectSummary } from './project.entity';
import { getDefaultStatuses, TaskStatusDefinition } from './task-status.entity';
import { AssignMemberDto, CreateProjectDto, UpdateProjectDto } from './project.dto';

const READ_ONLY_MESSAGE =
	'This project is completed and read-only. Set it back to Active to make changes.';

/** Reopening must be the whole request, so it cannot carry other edits past the read-only rule. */
function isOnlyReopening(dto: UpdateProjectDto): boolean {
	const fields = Object.entries(definedFields(dto));

	return fields.length === 1 && dto.status === ProjectStatus.ACTIVE;
}

/** CRC ProjectsService: owns membership; other features ask this service about it. */
@Injectable()
export class ProjectsService {
	constructor(
		@InjectRepository(Project) private readonly projects: Repository<Project>,
		@InjectRepository(ProjectMember) private readonly members: Repository<ProjectMember>,
		private readonly users: UsersService,
		private readonly policy: PolicyService,
	) {}

	/** Contract 38. Eligible assignees and their project roles, for members and administrators. */
	async listMembers(projectId: string, actor: Actor, page: PageDto): Promise<MemberProfile[]> {
		await this.requireAccess(projectId, actor);
		const members = await this.members.find({
			where: { projectId },
			order: { userId: 'ASC' },
			skip: page.offset,
			take: page.limit,
		});
		const users = await this.users.findManyForMembers(members.map((member) => member.userId));
		const roles = new Map(members.map((member) => [member.userId, member.role]));
		const viewerRole = roles.get(actor.userId);
		const seesAllEmails =
			actor.role === Role.ADMIN ||
			viewerRole === ProjectRole.OWNER ||
			viewerRole === ProjectRole.MANAGER;

		return users.flatMap(({ showEmail, ...user }) => {
			const projectRole = roles.get(user.id);
			const isVisible = showEmail || seesAllEmails || user.id === actor.userId;

			return projectRole ? [{ ...user, email: isVisible ? user.email : null, projectRole }] : [];
		});
	}

	/** Contracts 12 and 16. Project, Owner membership, and default statuses exist, or none do. */
	async create(dto: CreateProjectDto, actor: Actor): Promise<Project> {
		await this.users.findById(actor.userId);

		return this.projects.manager.transaction(async (manager) => {
			const project = await manager.save(
				Project,
				manager.create(Project, { ...dto, status: ProjectStatus.ACTIVE }),
			);
			await manager.save(ProjectMember, {
				projectId: project.id,
				userId: actor.userId,
				role: ProjectRole.OWNER,
			});
			await manager.insert(TaskStatusDefinition, getDefaultStatuses(project.id));

			return project;
		});
	}

	/** Contract 63. Direct reads also serve the administrator override. */
	async findOne(id: string, actor: Actor): Promise<ProjectSummary> {
		const project = await this.requireAccess(id, actor);
		const [summary] = await this.summarize([project], actor.userId);

		return summary;
	}

	/** Contract 17. Owners, Managers, and administrators can edit an existing project. */
	async update(id: string, dto: UpdateProjectDto, actor: Actor): Promise<Project> {
		await this.requireManagement(id, actor);

		return this.projects.manager.transaction(async (manager) => {
			const project = await manager.findOneOrFail(Project, {
				where: { id },
				lock: { mode: 'pessimistic_write' },
			});

			if (project.status === ProjectStatus.COMPLETED && !isOnlyReopening(dto))
				throw new ConflictException(READ_ONLY_MESSAGE);

			return manager.save(Object.assign(project, definedFields(dto)));
		});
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

		return this.summarize(projects, userId);
	}

	/**
	 * Contract 19, global administrators only: this adds someone without their consent, so everyone
	 * else goes through invitations. Repeating an assignment leaves one membership and keeps its role.
	 */
	async assignMember(projectId: string, dto: AssignMemberDto, actor: Actor): Promise<void> {
		await this.findById(projectId);
		this.policy.requireAdmin(actor);
		const { id: userId } = await this.users.findById(dto.userId);
		await this.members.manager.transaction(async (manager) => {
			await this.requireWritable(projectId, manager);
			await manager
				.createQueryBuilder()
				.insert()
				.into(ProjectMember)
				.values({ projectId, userId, role: dto.role ?? ProjectRole.MEMBER })
				.orIgnore()
				.execute();
		});
	}

	/** Contract 40. The Owner changes only through transfer, so one Owner always remains. */
	async updateMemberRole(
		projectId: string,
		userId: string,
		role: ProjectRole,
		actor: Actor,
	): Promise<MemberProfile> {
		await this.requireManagement(projectId, actor);
		const member = await this.members.findOneBy({ projectId, userId });

		if (!member) throw new NotFoundException('Project member not found.');

		if (member.role === ProjectRole.OWNER)
			throw new BadRequestException('Transfer ownership to change the Owner.');

		await this.members.manager.transaction(async (manager) => {
			await this.requireWritable(projectId, manager);
			await manager.update(ProjectMember, { projectId, userId }, { role });
		});

		return { ...(await this.users.findById(userId)), projectRole: role };
	}

	/** Contract 57. Their tasks stay in the project, unassigned; the account is untouched. */
	async removeMember(projectId: string, userId: string, actor: Actor): Promise<void> {
		await this.requireManagement(projectId, actor);
		const member = await this.members.findOneBy({ projectId, userId });

		if (!member) throw new NotFoundException('Project member not found.');

		if (member.role === ProjectRole.OWNER)
			throw new BadRequestException('Transfer ownership before removing the Owner.');

		if (userId === actor.userId)
			throw new BadRequestException('Use Leave project to remove yourself.');

		await this.deleteMembership(projectId, userId);
	}

	/** Contract 62. The Owner must transfer first, so a project always keeps its one Owner. */
	async leave(projectId: string, actor: Actor): Promise<void> {
		await this.findById(projectId);
		const role = await this.findRole(projectId, actor.userId);

		if (!role) throw new NotFoundException('You are not a member of this project.');

		if (role === ProjectRole.OWNER)
			throw new BadRequestException("Owners can't leave. Transfer ownership first.");

		await this.deleteMembership(projectId, actor.userId);
	}

	/** Contract 58. The old Owner becomes a Manager; demoting first keeps one Owner at all times. */
	async transferOwnership(projectId: string, userId: string, actor: Actor): Promise<void> {
		await this.findById(projectId);
		this.policy.requireProjectOwner(actor, await this.findRole(projectId, actor.userId));

		await this.members.manager.transaction(async (manager) => {
			await this.requireWritable(projectId, manager);
			const target = await manager.findOne(ProjectMember, {
				where: { projectId, userId },
				lock: { mode: 'pessimistic_write' },
			});

			if (!target) throw new NotFoundException('Project member not found.');

			if (target.role === ProjectRole.OWNER)
				throw new BadRequestException('This person is already the Owner.');

			await manager.update(
				ProjectMember,
				{ projectId, role: ProjectRole.OWNER },
				{ role: ProjectRole.MANAGER },
			);
			await manager.update(ProjectMember, { projectId, userId }, { role: ProjectRole.OWNER });
		});
	}

	/** Contract 59. Invitations go with the project through their cascading foreign key. */
	async remove(projectId: string, actor: Actor): Promise<void> {
		await this.findById(projectId);
		this.policy.requireProjectOwner(actor, await this.findRole(projectId, actor.userId));

		await this.projects.manager.transaction(async (manager) => {
			await this.requireWritable(projectId, manager);
			await manager.delete(Task, { projectId });
			await manager.delete(TaskStatusDefinition, { projectId });
			await manager.delete(ProjectMember, { projectId });
			await manager.delete(Project, { id: projectId });
		});
	}

	/**
	 * Decision 14: every write to a project's contents calls this after its permission check. With a
	 * manager it holds a shared lock until commit, so completing the project waits for the write.
	 */
	async requireWritable(projectId: string, manager?: EntityManager): Promise<void> {
		const project = manager
			? await manager.findOne(Project, {
					where: { id: projectId },
					lock: { mode: 'pessimistic_read' },
				})
			: await this.projects.findOneBy({ id: projectId });

		if (!project) throw new NotFoundException('Project not found.');

		if (project.status === ProjectStatus.COMPLETED) throw new ConflictException(READ_ONLY_MESSAGE);
	}

	/** Names only, for the Dashboard's workload: no email, so no privacy choice applies. */
	async listMemberNames(projectId: string): Promise<{ userId: string; fullName: string }[]> {
		const members = await this.members.findBy({ projectId });
		const users = await this.users.findManyById(members.map((member) => member.userId));

		return users.map((user) => ({ userId: user.id, fullName: user.fullName }));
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

	/** The user's role in a project, read per request so changes apply immediately. */
	async findRole(projectId: string, userId: string): Promise<ProjectRole | null> {
		return (await this.members.findOneBy({ projectId, userId }))?.role ?? null;
	}

	/** Contract 39 for writes: a missing project is 404 before any permission answer. */
	async requireManagement(projectId: string, actor: Actor): Promise<Project> {
		const project = await this.findById(projectId);
		this.policy.requireProjectManagement(actor, await this.findRole(projectId, actor.userId));

		return project;
	}

	/** Contract 39 for reads. */
	async requireAccess(projectId: string, actor: Actor): Promise<Project> {
		const project = await this.findById(projectId);
		this.policy.requireProjectAccess(actor, await this.findRole(projectId, actor.userId));

		return project;
	}

	/** Contract 25. The row update serializes concurrent creators; numbers are never reused. */
	async allocateTaskNumber(projectId: string, manager: EntityManager): Promise<number> {
		const result = await manager
			.createQueryBuilder()
			.update(Project)
			.set({ nextTaskNumber: () => 'next_task_number + 1' })
			.where('id = :projectId', { projectId })
			.returning('next_task_number')
			.execute();
		const [row] = result.raw as { next_task_number: number }[];

		return row.next_task_number - 1;
	}

	/** Two grouped lookups keep project lists from issuing queries per project. */
	private async summarize(projects: Project[], userId: string): Promise<ProjectSummary[]> {
		const projectIds = projects.map((project) => project.id);

		if (projectIds.length === 0) return [];

		const memberships = await this.members.findBy({ userId, projectId: In(projectIds) });
		const roles = new Map(memberships.map((member) => [member.projectId, member.role]));
		const counts = await this.countMembers(projectIds);

		return projects.map((project) => ({
			...project,
			memberCount: counts.get(project.id) ?? 0,
			myRole: roles.get(project.id) ?? null,
		}));
	}

	private async deleteMembership(projectId: string, userId: string): Promise<void> {
		await this.members.manager.transaction(async (manager) => {
			await this.requireWritable(projectId, manager);
			await manager.update(Task, { projectId, assigneeId: userId }, { assigneeId: null });
			await manager.delete(ProjectMember, { projectId, userId });
		});
	}

	private async countMembers(projectIds: string[]): Promise<Map<string, number>> {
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
