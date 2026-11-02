import { ForbiddenException, Injectable } from '@nestjs/common';
import { Actor, ProjectRole, Role } from './types';

const PROJECT_MANAGEMENT_ROLES: (ProjectRole | null)[] = [ProjectRole.OWNER, ProjectRole.MANAGER];

/** Role rules are centralized here; services enforce them before writing. */
@Injectable()
export class PolicyService {
	/** The user directory stays limited to global management roles. */
	requireManager(actor: Actor): void {
		if (![Role.ADMIN, Role.PROJECT_MANAGER].includes(actor.role))
			throw new ForbiddenException('A management role is required.');
	}

	/** Contract 39: Owners, Managers, and administrators manage a project. Denied by default. */
	requireProjectManagement(actor: Actor, projectRole: ProjectRole | null): void {
		if (actor.role !== Role.ADMIN && !PROJECT_MANAGEMENT_ROLES.includes(projectRole))
			throw new ForbiddenException('An Owner or Manager role in this project is required.');
	}

	/** Contracts 58 and 59: only the Owner or an administrator. */
	requireProjectOwner(actor: Actor, projectRole: ProjectRole | null): void {
		if (actor.role !== Role.ADMIN && projectRole !== ProjectRole.OWNER)
			throw new ForbiddenException('The project Owner is required.');
	}

	/** Contract 39: reading a project needs any membership, or the administrator override. */
	requireProjectAccess(actor: Actor, projectRole: ProjectRole | null): void {
		if (actor.role !== Role.ADMIN && projectRole === null)
			throw new ForbiddenException('Project membership is required.');
	}

	/** Contract 28: project management or the assigned member may change task status. */
	requireTaskEditor(
		actor: Actor,
		projectRole: ProjectRole | null,
		assigneeId: string | null,
	): void {
		const isAssignedMember = projectRole === ProjectRole.MEMBER && actor.userId === assigneeId;

		if (
			!isAssignedMember &&
			actor.role !== Role.ADMIN &&
			!PROJECT_MANAGEMENT_ROLES.includes(projectRole)
		)
			throw new ForbiddenException('Only the assignee or a manager may update this task.');
	}

	/** Contract 20: only administrators can change roles. */
	requireAdmin(actor: Actor): void {
		if (actor.role !== Role.ADMIN)
			throw new ForbiddenException('An administrator role is required.');
	}
}
