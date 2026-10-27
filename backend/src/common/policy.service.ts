import { ForbiddenException, Injectable } from '@nestjs/common';
import { Actor, Role } from './types';

/** Role rules are centralized here; services enforce them before writing. */
@Injectable()
export class PolicyService {
	/** Preconditions for project and task management in SDD contracts 12–27. */
	requireManager(actor: Actor): void {
		if (![Role.ADMIN, Role.PROJECT_MANAGER].includes(actor.role))
			throw new ForbiddenException('A management role is required.');
	}

	/** Contract 28: management or the assigned member may change task status. */
	requireTaskEditor(actor: Actor, assigneeId: string | null): void {
		if (actor.role === Role.TEAM_MEMBER && actor.userId !== assigneeId)
			throw new ForbiddenException('Only the assignee or a manager may update this task.');
	}

	/** Contract 20: only administrators can change roles. */
	requireAdmin(actor: Actor): void {
		if (actor.role !== Role.ADMIN)
			throw new ForbiddenException('An administrator role is required.');
	}
}
