import { Actor, ProjectRole } from '../types/models';
import { useSignedInSession } from './useSession';

export interface ProjectPermissions {
	/** False on a Completed project, for everyone. */
	canManage: boolean;
	/** Any member edits, cancels, and restores any task; deleting needs canManage. */
	canEditTasks: boolean;
	isReadOnly: boolean;
	/** Reopening is the one change a Completed project allows. */
	canReopen: boolean;
	/** Owners, Managers, and administrators see the project's Settings even while it is Completed. */
	canSeeProjectSettings: boolean;
	canOwn: boolean;
}

/** Only decides which controls to show. The server enforces the same rules on every request. */
export function getProjectPermissions(
	actor: Actor,
	projectRole: ProjectRole | null,
	projectStatus = 'ACTIVE',
): ProjectPermissions {
	const { isAdmin } = actor;
	const hasManagerRole = isAdmin || projectRole === 'OWNER' || projectRole === 'MANAGER';
	const isReadOnly = projectStatus === 'COMPLETED';
	const canManage = hasManagerRole && !isReadOnly;

	return {
		canManage,
		canEditTasks: !isReadOnly && (isAdmin || projectRole !== null),
		isReadOnly,
		canReopen: hasManagerRole,
		canSeeProjectSettings: hasManagerRole,
		canOwn: isAdmin || projectRole === 'OWNER',
	};
}

export function useProjectPermissions(
	projectRole: ProjectRole | null,
	projectStatus?: string,
): ProjectPermissions {
	return getProjectPermissions(useSignedInSession().actor, projectRole, projectStatus);
}
