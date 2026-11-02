import { useState } from 'react';
import { IssuedInvitation, OpenTaskCount, ProjectMember } from '../types/models';
import { InvitationsState, useInvitations } from './useInvitations';
import { useOpenTaskCounts } from './useOpenTaskCounts';
import { useUsers } from './useUsers';

export interface TeamRequest {
	projectId: string;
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

/** The Team tab's data and which of its dialogs is open. */
export function useTeam({ projectId, token, canManage, onProjectChange }: TeamRequest): Team {
	const [revision, setRevision] = useState(0);
	const [isInviting, setIsInviting] = useState(false);
	const [issued, setIssued] = useState<IssuedInvitation | null>(null);
	const invitations = useInvitations(projectId, token, canManage);

	return {
		members: useUsers<ProjectMember>(`/projects/${projectId}/members`, token, revision),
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
