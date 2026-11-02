import {
	AcceptedInvitation,
	Invitation,
	InvitationPreview,
	IssuedInvitation,
	ProjectRole,
} from '../types/models';
import { request } from './client';

const PAGE_SIZE = 100;

export async function listAllInvitations(token: string, projectId: string): Promise<Invitation[]> {
	const invitations: Invitation[] = [];

	for (let offset = 0; ; offset += PAGE_SIZE) {
		const page = await request<Invitation[]>(
			`/projects/${projectId}/invitations?offset=${offset}&limit=${PAGE_SIZE}`,
			token,
		);
		invitations.push(...page);

		if (page.length < PAGE_SIZE) return invitations;
	}
}

export function createInvitation(
	token: string,
	projectId: string,
	values: { email: string; role: ProjectRole },
): Promise<IssuedInvitation> {
	return request<IssuedInvitation>(`/projects/${projectId}/invitations`, token, 'POST', values);
}

export function regenerateInvitation(
	token: string,
	projectId: string,
	invitationId: string,
): Promise<IssuedInvitation> {
	return request<IssuedInvitation>(
		`/projects/${projectId}/invitations/${invitationId}/regenerate`,
		token,
		'POST',
	);
}

export function cancelInvitation(
	token: string,
	projectId: string,
	invitationId: string,
): Promise<Invitation> {
	return request<Invitation>(
		`/projects/${projectId}/invitations/${invitationId}/cancel`,
		token,
		'POST',
	);
}

export function getInvitationPreview(inviteToken: string): Promise<InvitationPreview> {
	return request<InvitationPreview>(`/invitations/${encodeURIComponent(inviteToken)}`);
}

export function acceptInvitation(token: string, inviteToken: string): Promise<AcceptedInvitation> {
	return request<AcceptedInvitation>(
		`/invitations/${encodeURIComponent(inviteToken)}/accept`,
		token,
		'POST',
	);
}
