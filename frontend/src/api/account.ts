import { Account, Role } from '../types/models';
import { request } from './client';

export function getAccount(token: string): Promise<Account> {
	return request<Account>('/auth/me', token);
}

export function updateAccount(
	token: string,
	changes: { fullName?: string; showEmail?: boolean },
): Promise<void> {
	return request<void>('/users/me', token, 'PATCH', changes);
}

export function changePassword(
	token: string,
	currentPassword: string,
	newPassword: string,
): Promise<void> {
	return request<void>('/auth/change-password', token, 'POST', { currentPassword, newPassword });
}

export function updateUserRole(token: string, userId: string, role: Role): Promise<void> {
	return request<void>(`/users/${userId}/role`, token, 'PATCH', { role });
}
