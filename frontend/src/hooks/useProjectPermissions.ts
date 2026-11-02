import { Actor, PROJECT_ROLE_LABELS, ProjectRole, ProjectSummary } from '../types/models';
import { useSignedInSession } from './useSession';

export interface ProjectPermissions {
	/** False on a Completed project, for everyone. */
	canManage: boolean;
	canEditTaskStatus: (assigneeId: string | null) => boolean;
	isReadOnly: boolean;
	/** Reopening is the one change a Completed project allows. */
	canReopen: boolean;
	canOwn: boolean;
}

/** Only decides which controls to show. The server enforces the same rules on every request. */
export function getProjectPermissions(
	actor: Actor,
	projectRole: ProjectRole | null,
	projectStatus = 'ACTIVE',
): ProjectPermissions {
	const isAdmin = actor.role === 'ADMIN';
	const hasManagerRole = isAdmin || projectRole === 'OWNER' || projectRole === 'MANAGER';
	const isReadOnly = projectStatus === 'COMPLETED';
	const canManage = hasManagerRole && !isReadOnly;

	return {
		canManage,
		canEditTaskStatus: (assigneeId) =>
			canManage || (!isReadOnly && projectRole === 'MEMBER' && assigneeId === actor.userId),
		isReadOnly,
		canReopen: hasManagerRole,
		canOwn: isAdmin || projectRole === 'OWNER',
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

export function useProjectPermissions(
	projectRole: ProjectRole | null,
	projectStatus?: string,
): ProjectPermissions {
	return getProjectPermissions(useSignedInSession().actor, projectRole, projectStatus);
}
