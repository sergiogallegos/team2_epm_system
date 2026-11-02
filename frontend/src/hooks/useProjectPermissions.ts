import { Actor, ProjectRole } from '../types/models';
import { useSignedInSession } from './useSession';

export interface ProjectPermissions {
	canManage: boolean;
	canEditTaskStatus: (assigneeId: string | null) => boolean;
}

/** Only decides which controls to show. The server enforces the same rules on every request. */
export function getProjectPermissions(
	actor: Actor,
	projectRole: ProjectRole | null,
): ProjectPermissions {
	const canManage = actor.role === 'ADMIN' || projectRole === 'OWNER' || projectRole === 'MANAGER';

	return {
		canManage,
		canEditTaskStatus: (assigneeId) =>
			canManage || (projectRole === 'MEMBER' && assigneeId === actor.userId),
	};
}

export function useProjectPermissions(projectRole: ProjectRole | null): ProjectPermissions {
	return getProjectPermissions(useSignedInSession().actor, projectRole);
}
