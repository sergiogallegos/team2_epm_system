import { createHash, randomBytes } from 'node:crypto';
import {
	ConflictException,
	ForbiddenException,
	HttpException,
	HttpStatus,
	Inject,
	Injectable,
	NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, In, Repository } from 'typeorm';
import { Actor } from '../common/types';
import { PageDto } from '../common/input.dto';
import { CLOCK, Clock } from '../projects/metrics.service';
import { ProjectMember } from '../projects/project.entity';
import { ProjectsService } from '../projects/projects.service';
import { UsersService } from '../users/users.service';
import { CreateInvitationDto } from './invitation.dto';
import {
	AcceptedInvitation,
	InvitationPreview,
	InvitationStatus,
	InvitationView,
	IssuedInvitation,
	ProjectInvitation,
} from './invitation.entity';

const LINK_LIFETIME_MS = 7 * 86_400_000;
const REGENERATE_COOLDOWN_MS = 60_000;
const TOKEN_BYTES = 32;
const INVALID_LINK = 'This invitation is no longer valid.';

function hashToken(token: string): string {
	return createHash('sha256').update(token).digest('hex');
}

function toView(invitation: ProjectInvitation): InvitationView {
	const { id, email, role, status, lastLinkAt, expiresAt } = invitation;

	return { id, email, role, status, lastLinkAt, expiresAt };
}

function isUniqueViolation(error: unknown): boolean {
	return (
		error instanceof Error &&
		'driverError' in error &&
		(error.driverError as { code?: string }).code === '23505'
	);
}

/** Contracts 52–56. Each change holds the row lock, so a link cannot be used while it is replaced. */
@Injectable()
export class InvitationsService {
	constructor(
		@InjectRepository(ProjectInvitation)
		private readonly invitations: Repository<ProjectInvitation>,
		private readonly projects: ProjectsService,
		private readonly users: UsersService,
		@Inject(CLOCK) private readonly clock: Clock,
	) {}

	/** Contract 52. A cancelled invitation for the same email is replaced by the new one. */
	async create(
		projectId: string,
		dto: CreateInvitationDto,
		actor: Actor,
	): Promise<IssuedInvitation> {
		await this.projects.requireManagement(projectId, actor);
		const existing = await this.users.findByEmail(dto.email);

		if (existing && (await this.projects.findRole(projectId, existing.id)))
			throw new ConflictException('This person is already a member of the project.');

		const { token, fields } = this.issueLink();

		try {
			const invitation = await this.invitations.manager.transaction(async (manager) => {
				await this.projects.requireWritable(projectId, manager);
				await manager.delete(ProjectInvitation, {
					projectId,
					email: dto.email,
					status: InvitationStatus.CANCELLED,
				});

				return manager.save(
					manager.create(ProjectInvitation, {
						...dto,
						...fields,
						projectId,
						invitedBy: actor.userId,
					}),
				);
			});

			return { ...toView(invitation), token };
		} catch (error: unknown) {
			if (isUniqueViolation(error))
				throw new ConflictException(
					'An invitation is already pending for this email. Use the Invitations table.',
				);

			throw error;
		}
	}

	/** The Invitations table: accepted invitations have become members and are left out. */
	async list(projectId: string, actor: Actor, page: PageDto): Promise<InvitationView[]> {
		await this.projects.requireManagement(projectId, actor);
		const invitations = await this.invitations.find({
			where: {
				projectId,
				status: In([InvitationStatus.PENDING, InvitationStatus.CANCELLED]),
			},
			order: { createdAt: 'ASC', id: 'ASC' },
			skip: page.offset,
			take: page.limit,
		});

		return invitations.map(toView);
	}

	/** Contract 53. The new token replaces the old hash, so the old link stops working. */
	async regenerate(projectId: string, id: string, actor: Actor): Promise<IssuedInvitation> {
		await this.projects.requireManagement(projectId, actor);

		return this.invitations.manager.transaction(async (manager) => {
			await this.projects.requireWritable(projectId, manager);
			const invitation = await this.lockPending(manager, projectId, id);

			if (this.clock().getTime() - invitation.lastLinkAt.getTime() < REGENERATE_COOLDOWN_MS)
				throw new HttpException(
					'Wait a minute before regenerating this link.',
					HttpStatus.TOO_MANY_REQUESTS,
				);

			const { token, fields } = this.issueLink();
			const saved = await manager.save(Object.assign(invitation, fields));

			return { ...toView(saved), token };
		});
	}

	/** Contract 54. */
	async cancel(projectId: string, id: string, actor: Actor): Promise<InvitationView> {
		await this.projects.requireManagement(projectId, actor);

		return this.invitations.manager.transaction(async (manager) => {
			await this.projects.requireWritable(projectId, manager);
			const invitation = await this.lockPending(manager, projectId, id);
			invitation.status = InvitationStatus.CANCELLED;

			return toView(await manager.save(invitation));
		});
	}

	/** Contract 55. Public; every kind of invalid link gets the same answer. */
	async findByToken(token: string): Promise<InvitationPreview> {
		const invitation = await this.invitations.findOneBy({ tokenHash: hashToken(token) });

		if (!invitation || !this.isUsable(invitation)) throw new NotFoundException(INVALID_LINK);

		const [project, inviter] = await Promise.all([
			this.projects.findById(invitation.projectId),
			this.users.findById(invitation.invitedBy),
		]);

		return {
			email: invitation.email,
			role: invitation.role,
			projectName: project.name,
			inviterName: inviter.fullName,
			expiresAt: invitation.expiresAt,
		};
	}

	/** Contract 56. Requires the token and a matching account email; joining is atomic. */
	async accept(token: string, actor: Actor): Promise<AcceptedInvitation> {
		const { email } = await this.users.findById(actor.userId);

		return this.invitations.manager.transaction(async (manager) => {
			const invitation = await manager.findOne(ProjectInvitation, {
				where: { tokenHash: hashToken(token) },
				lock: { mode: 'pessimistic_write' },
			});

			if (!invitation || !this.isUsable(invitation)) throw new NotFoundException(INVALID_LINK);

			if (invitation.email !== email)
				throw new ForbiddenException('This invitation is for a different email.');

			const { projectId } = invitation;
			// The link stays valid, so it works again if the project is reopened.
			await this.projects.requireWritable(projectId, manager);
			await manager
				.createQueryBuilder()
				.insert()
				.into(ProjectMember)
				.values({ projectId, userId: actor.userId, role: invitation.role })
				.orIgnore()
				.execute();
			invitation.status = InvitationStatus.ACCEPTED;
			await manager.save(invitation);
			// Someone already in the project keeps the role they have.
			const { role } = await manager.findOneByOrFail(ProjectMember, {
				projectId,
				userId: actor.userId,
			});
			const { name } = await this.projects.findById(projectId);

			return { projectId, projectName: name, role };
		});
	}

	private isUsable(invitation: ProjectInvitation): boolean {
		return (
			invitation.status === InvitationStatus.PENDING &&
			invitation.expiresAt.getTime() > this.clock().getTime()
		);
	}

	private issueLink(): {
		token: string;
		fields: Pick<ProjectInvitation, 'tokenHash' | 'lastLinkAt' | 'expiresAt'>;
	} {
		const token = randomBytes(TOKEN_BYTES).toString('base64url');
		const now = this.clock();

		return {
			token,
			fields: {
				tokenHash: hashToken(token),
				lastLinkAt: now,
				expiresAt: new Date(now.getTime() + LINK_LIFETIME_MS),
			},
		};
	}

	private async lockPending(
		manager: EntityManager,
		projectId: string,
		id: string,
	): Promise<ProjectInvitation> {
		const invitation = await manager.findOne(ProjectInvitation, {
			where: { id, projectId },
			lock: { mode: 'pessimistic_write' },
		});

		if (!invitation) throw new NotFoundException('Invitation not found.');

		if (invitation.status !== InvitationStatus.PENDING)
			throw new ConflictException('This invitation is no longer pending.');

		return invitation;
	}
}
