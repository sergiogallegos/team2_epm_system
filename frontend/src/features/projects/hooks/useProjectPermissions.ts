import { Actor, ProjectMember, ProjectRole } from '../../../types/models';
import { useSignedInSession } from '../../../context/useSession';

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
	isOwner: boolean;
	/** Owner or Manager by project role, without the administrator override. */
	holdsManagerRole: boolean;
	/** Why you can't leave (contract 62): the Owner must transfer first, and Completed is read-only. */
	leaveBlock: 'OWNER' | 'READ_ONLY' | null;
}

/** Only decides which controls to show. The server enforces the same rules on every request. */
export function getProjectPermissions(
	actor: Actor,
	projectRole: ProjectRole | null,
	projectStatus = 'ACTIVE',
): ProjectPermissions {
	const { isAdmin } = actor;
	const isOwner = projectRole === 'OWNER';
	const holdsManagerRole = isOwner || projectRole === 'MANAGER';
	const hasManagerRole = isAdmin || holdsManagerRole;
	const isReadOnly = projectStatus === 'COMPLETED';
	const canManage = hasManagerRole && !isReadOnly;

	return {
		canManage,
		canEditTasks: !isReadOnly && (isAdmin || projectRole !== null),
		isReadOnly,
		canReopen: hasManagerRole,
		canSeeProjectSettings: hasManagerRole,
		canOwn: isAdmin || isOwner,
		isOwner,
		holdsManagerRole,
		leaveBlock: isOwner ? 'OWNER' : isReadOnly ? 'READ_ONLY' : null,
	};
}

export interface MemberActions {
	canChangeRole: boolean;
	canRemove: boolean;
}

/**
 * What a manager may do to another member (contracts 40 and 57). The Owner has no actions:
 * ownership moves only by transfer. You leave a project rather than remove yourself.
 */
export function getMemberActions(
	canManage: boolean,
	member: ProjectMember,
	actorId: string,
): MemberActions {
	const canChangeRole = canManage && member.projectRole !== 'OWNER';

	return { canChangeRole, canRemove: canChangeRole && member.id !== actorId };
}

export function useProjectPermissions(
	projectRole: ProjectRole | null,
	projectStatus?: string,
): ProjectPermissions {
	return getProjectPermissions(useSignedInSession().actor, projectRole, projectStatus);
}
