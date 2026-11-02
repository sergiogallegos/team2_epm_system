import { describe, expect, test } from 'vitest';
import { Actor, Role } from '../types/models';
import { getProjectPermissions } from './useProjectPermissions';

const actor = (role: Role): Actor => ({
	userId: 'me',
	email: 'me@example.com',
	fullName: 'Me',
	role,
});

describe('project permissions', () => {
	test.each(['OWNER', 'MANAGER'] as const)('a project %s can manage', (projectRole) => {
		expect(getProjectPermissions(actor('TEAM_MEMBER'), projectRole).canManage).toBe(true);
	});

	test('an administrator can manage without membership', () => {
		expect(getProjectPermissions(actor('ADMIN'), null).canManage).toBe(true);
	});

	test('a global Project Manager who is a project Member cannot manage', () => {
		expect(getProjectPermissions(actor('PROJECT_MANAGER'), 'MEMBER').canManage).toBe(false);
	});

	test('a Member can change the status of their own task', () => {
		const { canEditTaskStatus } = getProjectPermissions(actor('TEAM_MEMBER'), 'MEMBER');
		expect(canEditTaskStatus('me')).toBe(true);
	});

	test.each(['someone-else', null])('a Member cannot change a task assigned to %s', (assignee) => {
		const { canEditTaskStatus } = getProjectPermissions(actor('TEAM_MEMBER'), 'MEMBER');
		expect(canEditTaskStatus(assignee)).toBe(false);
	});

	test('a Manager can change any task status', () => {
		const { canEditTaskStatus } = getProjectPermissions(actor('TEAM_MEMBER'), 'MANAGER');
		expect(canEditTaskStatus(null)).toBe(true);
	});
});
