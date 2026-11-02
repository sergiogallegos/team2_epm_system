import { describe, expect, test } from 'vitest';
import { Actor, ProjectRole, ProjectSummary, Role } from '../types/models';
import { getProjectPermissions, getProjectRoleLabel } from './useProjectPermissions';

const actor = (role: Role): Actor => ({
	userId: 'me',
	email: 'me@example.com',
	fullName: 'Me',
	role,
});

const project = (myRole: ProjectRole | null): ProjectSummary => ({
	id: 'p1',
	name: 'Bridge',
	description: '',
	dueDate: null,
	status: 'ACTIVE',
	memberCount: 1,
	myRole,
});

describe('sidebar role label', () => {
	test.each([
		['OWNER', 'Owner'],
		['MANAGER', 'Manager'],
		['MEMBER', 'Member'],
	] as const)('shows the project role %s', (role, label) => {
		expect(getProjectRoleLabel(actor('TEAM_MEMBER'), project(role))).toBe(label);
	});

	test('prefers the project role for an administrator who is a member', () => {
		expect(getProjectRoleLabel(actor('ADMIN'), project('MEMBER'))).toBe('Member');
	});

	test('shows Admin for an administrator outside the project', () => {
		expect(getProjectRoleLabel(actor('ADMIN'), project(null))).toBe('Admin');
	});

	test('is hidden when no project is open', () => {
		expect(getProjectRoleLabel(actor('ADMIN'), undefined)).toBeNull();
	});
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

describe('a Completed project', () => {
	test.each(['OWNER', 'MANAGER'] as const)('%s can only reopen it', (role) => {
		const permissions = getProjectPermissions(actor('TEAM_MEMBER'), role, 'COMPLETED');
		expect(permissions).toMatchObject({ canManage: false, isReadOnly: true, canReopen: true });
		expect(permissions.canEditTaskStatus('me')).toBe(false);
	});

	test('a Member cannot edit their own task or reopen it', () => {
		const permissions = getProjectPermissions(actor('TEAM_MEMBER'), 'MEMBER', 'COMPLETED');
		expect(permissions.canReopen).toBe(false);
		expect(permissions.canEditTaskStatus('me')).toBe(false);
	});

	test('an administrator is held to the same rule', () => {
		const permissions = getProjectPermissions(actor('ADMIN'), null, 'COMPLETED');
		expect(permissions).toMatchObject({ canManage: false, canReopen: true, canOwn: true });
	});

	test('an Active project is unchanged', () => {
		const permissions = getProjectPermissions(actor('TEAM_MEMBER'), 'MEMBER');
		expect(permissions.isReadOnly).toBe(false);
		expect(permissions.canEditTaskStatus('me')).toBe(true);
		expect(permissions.canOwn).toBe(false);
	});
});
