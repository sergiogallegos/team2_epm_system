import { describe, expect, test } from 'vitest';
import { Actor } from '../types/models';
import { getProjectPermissions } from './useProjectPermissions';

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
