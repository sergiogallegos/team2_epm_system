import { HttpException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { Actor, ProjectRole, Role } from '../common/types';
import { ProjectsService } from '../projects/projects.service';
import { UsersService } from '../users/users.service';
import { InvitationStatus, ProjectInvitation } from './invitation.entity';
import { InvitationsService } from './invitations.service';

const ACTOR: Actor = { userId: 'u1', email: 'owner@example.com', role: Role.TEAM_MEMBER };
const NOW = Date.UTC(2026, 10, 2, 12);

function pendingInvitation(lastLinkAt: number): ProjectInvitation {
	return Object.assign(new ProjectInvitation(), {
		id: 'i1',
		projectId: 'p1',
		email: 'new@example.com',
		role: ProjectRole.MEMBER,
		status: InvitationStatus.PENDING,
		tokenHash: 'old-hash',
		lastLinkAt: new Date(lastLinkAt),
		expiresAt: new Date(lastLinkAt + 86_400_000),
	});
}

/** A service whose transaction hands the callback a manager returning this invitation. */
function buildService(invitation: ProjectInvitation | null): InvitationsService {
	const manager = {
		findOne: jest.fn().mockResolvedValue(invitation),
		save: jest.fn((saved: ProjectInvitation) => Promise.resolve(saved)),
	};
	const repository = {
		manager: {
			transaction: (run: (inner: typeof manager) => Promise<unknown>) => run(manager),
		},
	} as unknown as Repository<ProjectInvitation>;

	return new InvitationsService(
		repository,
		{
			requireManagement: jest.fn().mockResolvedValue({}),
			requireWritable: jest.fn().mockResolvedValue(undefined),
		} as unknown as ProjectsService,
		{} as UsersService,
		() => new Date(NOW),
	);
}

describe('InvitationsService.regenerate', () => {
	test('refuses inside the cooldown with status 429', async () => {
		const service = buildService(pendingInvitation(NOW - 59_999));
		const failure = await service.regenerate('p1', 'i1', ACTOR).catch((error: unknown) => error);
		expect(failure).toBeInstanceOf(HttpException);
		expect((failure as HttpException).getStatus()).toBe(429);
	});

	test('replaces the hash and returns a token that is not the stored value', async () => {
		const invitation = pendingInvitation(NOW - 60_000);
		const result = await buildService(invitation).regenerate('p1', 'i1', ACTOR);
		expect(invitation.tokenHash).not.toBe('old-hash');
		expect(invitation.tokenHash).toMatch(/^[0-9a-f]{64}$/);
		expect(result.token).not.toBe(invitation.tokenHash);
		expect(result).not.toHaveProperty('tokenHash');
	});
});
