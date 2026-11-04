import { Account, Theme } from '../types/models';

export interface AccountChanges {
	firstName?: string;
	lastName?: string;
	showEmail?: boolean;
	theme?: Theme;
}
import { request } from './client';

export function getAccount(token: string): Promise<Account> {
	return request<Account>('/auth/me', token);
}

export function updateAccount(token: string, changes: AccountChanges): Promise<void> {
	return request<void>('/users/me', token, 'PATCH', changes);
}

export function changePassword(
	token: string,
	currentPassword: string,
	newPassword: string,
): Promise<void> {
	return request<void>('/auth/change-password', token, 'POST', { currentPassword, newPassword });
}

export function updateUserAdmin(token: string, userId: string, isAdmin: boolean): Promise<void> {
	return request<void>(`/users/${userId}/admin`, token, 'PATCH', { isAdmin });
}
