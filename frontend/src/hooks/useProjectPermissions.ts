import { Actor, PROJECT_ROLE_LABELS, ProjectRole, ProjectSummary } from '../types/models';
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

/** The sidebar's role line: nothing outside a project, Admin when viewing without membership. */
export function getProjectRoleLabel(
	actor: Actor,
	project: ProjectSummary | undefined,
): string | null {
	if (!project) return null;

	if (project.myRole) return PROJECT_ROLE_LABELS[project.myRole];

	return actor.role === 'ADMIN' ? 'Admin' : null;
}

export function useProjectPermissions(projectRole: ProjectRole | null): ProjectPermissions {
	return getProjectPermissions(useSignedInSession().actor, projectRole);
}
