import { useState } from 'react';
import {
	IssuedInvitation,
	OpenTaskCount,
	ProjectMember,
	ProjectSummary,
} from '../../../types/models';
import { InvitationsState, useInvitations } from './useInvitations';
import { useOpenTaskCounts } from './useOpenTaskCounts';
import { useUsers } from '../../../hooks/useUsers';

export interface TeamRequest {
	project: ProjectSummary;
	token: string;
	canManage: boolean;
	onProjectChange: () => Promise<void>;
}

export interface Team {
	members: { users: ProjectMember[]; loading: boolean; error: string };
	counts: OpenTaskCount[];
	invitations: InvitationsState;
	isInviting: boolean;
	issued: IssuedInvitation | null;
	onInvite: () => void;
	onCloseInvite: () => void;
	onCloseLink: () => void;
	onIssued: (invitation: IssuedInvitation) => Promise<void>;
	onMembersChange: () => Promise<void>;
}

/**
 * The Team tab's data and which of its dialogs is open. Members are read again whenever the project
 * is refreshed, so a change made elsewhere, such as a transfer in Settings, shows here too.
 */
export function useTeam({ project, token, canManage, onProjectChange }: TeamRequest): Team {
	const projectId = project.id;
	const [revision, setRevision] = useState(0);
	const [isInviting, setIsInviting] = useState(false);
	const [issued, setIssued] = useState<IssuedInvitation | null>(null);
	const invitations = useInvitations(projectId, token, canManage);

	return {
		members: useUsers<ProjectMember>(`/projects/${projectId}/members`, token, project),
		counts: useOpenTaskCounts(projectId, token, revision),
		invitations,
		isInviting,
		issued,
		onInvite: () => setIsInviting(true),
		onCloseInvite: () => setIsInviting(false),
		onCloseLink: () => setIssued(null),
		onIssued: async (invitation) => {
			await invitations.onRefresh();
			setIsInviting(false);
			setIssued(invitation);
		},
		onMembersChange: async () => {
			setRevision((value) => value + 1);
			await onProjectChange();
		},
	};
}
