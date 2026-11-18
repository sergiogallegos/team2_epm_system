import { OpenTaskCount, ProjectMember, ProjectRole } from '../../types/models';
import { countOf } from '../../utils/display';

const COOLDOWN_SECONDS = 60;

export const ROLE_DESCRIPTIONS: Record<ProjectRole, string> = {
	OWNER: 'Has full control, including deleting the project and transferring ownership.',
	MANAGER: 'Manages tasks, statuses, members, and settings.',
	MEMBER: 'Works on assigned tasks and updates their status.',
};

export function filterMembers(members: ProjectMember[], query: string): ProjectMember[] {
	const needle = query.trim().toLowerCase();

	return members.filter(
		({ fullName, email }) =>
			fullName.toLowerCase().includes(needle) || email?.toLowerCase().includes(needle),
	);
}

export function countOpenTasks(counts: OpenTaskCount[], userId: string): number {
	return counts.find((entry) => entry.assigneeId === userId)?.count ?? 0;
}

export function getInviteLink(token: string, origin = window.location.origin): string {
	return `${origin}/invite/${token}`;
}

/** Whole seconds until a link can be regenerated, never more than the cooldown despite clock skew. */
export function getCooldownSeconds(lastLinkAt: string, now: number): number {
	const elapsed = (now - new Date(lastLinkAt).getTime()) / 1000;

	return Math.min(COOLDOWN_SECONDS, Math.max(0, Math.ceil(COOLDOWN_SECONDS - elapsed)));
}

export function formatCooldown(seconds: number): string {
	return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

export function formatRemovalWarning(projectName: string, memberCount: number): string {
	const tasks = countOf(memberCount, 'open task');

	return `They'll lose access to ${projectName}. ${tasks} assigned to them will become unassigned. Their account stays active.`;
}
