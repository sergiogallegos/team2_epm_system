import { describe, expect, test } from 'vitest';
import { Actor, ProjectMember, ProjectRole } from '../../../types/models';
import { getMemberActions, getProjectPermissions } from './useProjectPermissions';

const actor = (role: 'ADMIN' | 'USER'): Actor => ({
	userId: 'me',
	email: 'me@example.com',
	firstName: 'Me',
	lastName: 'Test',
	fullName: 'Me Test',
	isAdmin: role === 'ADMIN',
});

describe('project permissions', () => {
	test.each(['OWNER', 'MANAGER'] as const)('a project %s can manage', (projectRole) => {
		expect(getProjectPermissions(actor('USER'), projectRole).canManage).toBe(true);
	});

	test('an administrator can manage without membership', () => {
		expect(getProjectPermissions(actor('ADMIN'), null).canManage).toBe(true);
	});

	test('a project Member who is not an administrator cannot manage', () => {
		expect(getProjectPermissions(actor('USER'), 'MEMBER').canManage).toBe(false);
	});

	test.each(['MEMBER', 'MANAGER', 'OWNER'] as const)('a project %s can edit tasks', (role) => {
		expect(getProjectPermissions(actor('USER'), role).canEditTasks).toBe(true);
	});

	test('an administrator outside the project can edit tasks; a non-member cannot', () => {
		expect(getProjectPermissions(actor('ADMIN'), null).canEditTasks).toBe(true);
		expect(getProjectPermissions(actor('USER'), null).canEditTasks).toBe(false);
	});

	test('a Member can edit tasks but not manage, so cannot delete', () => {
		const permissions = getProjectPermissions(actor('USER'), 'MEMBER');
		expect(permissions).toMatchObject({ canEditTasks: true, canManage: false });
	});
});

describe('a Completed project', () => {
	test.each(['OWNER', 'MANAGER'] as const)('%s can only reopen it', (role) => {
		const permissions = getProjectPermissions(actor('USER'), role, 'COMPLETED');
		expect(permissions).toMatchObject({ canManage: false, isReadOnly: true, canReopen: true });
		expect(permissions.canEditTasks).toBe(false);
	});

	test('a Member cannot edit their own task or reopen it', () => {
		const permissions = getProjectPermissions(actor('USER'), 'MEMBER', 'COMPLETED');
		expect(permissions.canReopen).toBe(false);
		expect(permissions.canEditTasks).toBe(false);
	});

	test('an administrator is held to the same rule', () => {
		const permissions = getProjectPermissions(actor('ADMIN'), null, 'COMPLETED');
		expect(permissions).toMatchObject({ canManage: false, canReopen: true, canOwn: true });
	});

	test('an Active project is unchanged', () => {
		const permissions = getProjectPermissions(actor('USER'), 'MEMBER');
		expect(permissions.isReadOnly).toBe(false);
		expect(permissions.canEditTasks).toBe(true);
		expect(permissions.canOwn).toBe(false);
	});
});

describe('project Settings sections', () => {
	test.each([
		['OWNER', 'ACTIVE', true],
		['MANAGER', 'COMPLETED', true],
		['MEMBER', 'ACTIVE', false],
	] as const)('a project %s on a %s project sees them: %s', (role, status, expected) => {
		const permissions = getProjectPermissions(actor('USER'), role, status);
		expect(permissions.canSeeProjectSettings).toBe(expected);
	});

	test('an administrator outside the project sees them', () => {
		expect(getProjectPermissions(actor('ADMIN'), null).canSeeProjectSettings).toBe(true);
	});
});

describe('leaving a project (contract 62)', () => {
	test('the Owner must transfer first, even as an administrator', () => {
		expect(getProjectPermissions(actor('ADMIN'), 'OWNER').leaveBlock).toBe('OWNER');
	});

	test('nobody leaves a Completed project', () => {
		expect(getProjectPermissions(actor('USER'), 'MEMBER', 'COMPLETED').leaveBlock).toBe(
			'READ_ONLY',
		);
	});

	test.each(['MANAGER', 'MEMBER'] as const)('a %s may leave an Active project', (role) => {
		expect(getProjectPermissions(actor('USER'), role).leaveBlock).toBeNull();
	});
});

describe('manager role without the administrator override', () => {
	test.each([
		['OWNER', true],
		['MANAGER', true],
		['MEMBER', false],
	] as const)('a project %s: %s', (role, expected) => {
		expect(getProjectPermissions(actor('ADMIN'), role).holdsManagerRole).toBe(expected);
	});
});

describe('actions on a member (contracts 40 and 57)', () => {
	const member = (id: string, projectRole: ProjectRole): ProjectMember => ({
		id,
		email: null,
		fullName: 'Someone',
		isAdmin: false,
		projectRole,
	});

	test('a manager can change and remove another member', () => {
		expect(getMemberActions(true, member('u2', 'MANAGER'), 'me')).toEqual({
			canChangeRole: true,
			canRemove: true,
		});
	});

	test('the Owner has no actions; ownership moves only by transfer', () => {
		expect(getMemberActions(true, member('u2', 'OWNER'), 'me')).toEqual({
			canChangeRole: false,
			canRemove: false,
		});
	});

	test('you can change your own role but leave instead of removing yourself', () => {
		expect(getMemberActions(true, member('me', 'MANAGER'), 'me')).toEqual({
			canChangeRole: true,
			canRemove: false,
		});
	});

	test('without manage rights there are no actions', () => {
		expect(getMemberActions(false, member('u2', 'MEMBER'), 'me')).toEqual({
			canChangeRole: false,
			canRemove: false,
		});
	});
});
