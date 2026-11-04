import { ForbiddenException, Injectable } from '@nestjs/common';
import { Actor, ProjectRole } from './types';

const PROJECT_MANAGEMENT_ROLES: (ProjectRole | null)[] = [ProjectRole.OWNER, ProjectRole.MANAGER];

/** Role rules are centralized here; services enforce them before writing. */
@Injectable()
export class PolicyService {
	/** Contract 39: Owners, Managers, and administrators manage a project. Denied by default. */
	requireProjectManagement(actor: Actor, projectRole: ProjectRole | null): void {
		if (!actor.isAdmin && !PROJECT_MANAGEMENT_ROLES.includes(projectRole))
			throw new ForbiddenException('An Owner or Manager role in this project is required.');
	}

	/** Contracts 58 and 59: only the Owner or an administrator. */
	requireProjectOwner(actor: Actor, projectRole: ProjectRole | null): void {
		if (!actor.isAdmin && projectRole !== ProjectRole.OWNER)
			throw new ForbiddenException('The project Owner is required.');
	}

	/** Contract 39: reading a project needs any membership, or the administrator override. */
	requireProjectAccess(actor: Actor, projectRole: ProjectRole | null): void {
		if (!actor.isAdmin && projectRole === null)
			throw new ForbiddenException('Project membership is required.');
	}

	/** Contract 20: only administrators manage users. */
	requireAdmin(actor: Actor): void {
		if (!actor.isAdmin) throw new ForbiddenException('An administrator is required.');
	}
}
