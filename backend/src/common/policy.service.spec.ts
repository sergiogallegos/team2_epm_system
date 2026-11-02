import { ForbiddenException } from '@nestjs/common';
import { PolicyService } from './policy.service';
import { Actor, ProjectRole, Role } from './types';

const policy = new PolicyService();

const actor = (role: Role): Actor => ({ userId: 'member-id', email: 'member@example.com', role });

const MANAGING_ROLES = [ProjectRole.OWNER, ProjectRole.MANAGER];

describe('user directory', () => {
	test.each([Role.ADMIN, Role.PROJECT_MANAGER])('allows %s', (role) => {
		expect(() => policy.requireManager(actor(role))).not.toThrow();
	});

	test('rejects Team Members', () => {
		expect(() => policy.requireManager(actor(Role.TEAM_MEMBER))).toThrow(ForbiddenException);
	});
});

describe('contract 39 project management', () => {
	test.each(MANAGING_ROLES)('allows a project %s with any global role', (projectRole) => {
		expect(() =>
			policy.requireProjectManagement(actor(Role.TEAM_MEMBER), projectRole),
		).not.toThrow();
	});

	test('allows the administrator override without membership', () => {
		expect(() => policy.requireProjectManagement(actor(Role.ADMIN), null)).not.toThrow();
	});

	test('rejects a project Member even with a global management role', () => {
		expect(() =>
			policy.requireProjectManagement(actor(Role.PROJECT_MANAGER), ProjectRole.MEMBER),
		).toThrow(ForbiddenException);
	});

	test('rejects a global Project Manager outside the project', () => {
		expect(() => policy.requireProjectManagement(actor(Role.PROJECT_MANAGER), null)).toThrow(
			ForbiddenException,
		);
	});
});

describe('contract 39 project access', () => {
	test.each(Object.values(ProjectRole))('allows a project %s', (projectRole) => {
		expect(() => policy.requireProjectAccess(actor(Role.TEAM_MEMBER), projectRole)).not.toThrow();
	});

	test('allows the administrator override without membership', () => {
		expect(() => policy.requireProjectAccess(actor(Role.ADMIN), null)).not.toThrow();
	});

	test('rejects a global Project Manager outside the project', () => {
		expect(() => policy.requireProjectAccess(actor(Role.PROJECT_MANAGER), null)).toThrow(
			ForbiddenException,
		);
	});
});

describe('contract 28 status permission', () => {
	const member = actor(Role.TEAM_MEMBER);

	test('allows the assigned Member', () => {
		expect(() => policy.requireTaskEditor(member, ProjectRole.MEMBER, 'member-id')).not.toThrow();
	});

	test('rejects an unrelated Member', () => {
		expect(() => policy.requireTaskEditor(member, ProjectRole.MEMBER, 'other-id')).toThrow(
			ForbiddenException,
		);
	});

	test('rejects a Member editing an unassigned task', () => {
		expect(() => policy.requireTaskEditor(member, ProjectRole.MEMBER, null)).toThrow(
			ForbiddenException,
		);
	});

	test.each(MANAGING_ROLES)('allows a project %s on an unassigned task', (projectRole) => {
		expect(() => policy.requireTaskEditor(member, projectRole, null)).not.toThrow();
	});

	test('allows the administrator override without membership', () => {
		expect(() => policy.requireTaskEditor(actor(Role.ADMIN), null, null)).not.toThrow();
	});

	test('rejects a global Project Manager outside the project', () => {
		expect(() => policy.requireTaskEditor(actor(Role.PROJECT_MANAGER), null, null)).toThrow(
			ForbiddenException,
		);
	});

	test('rejects a former assignee who has no membership', () => {
		expect(() => policy.requireTaskEditor(member, null, 'member-id')).toThrow(ForbiddenException);
	});
});

describe('contract 20 role assignment', () => {
	test('allows administrators', () => {
		expect(() => policy.requireAdmin(actor(Role.ADMIN))).not.toThrow();
	});

	test.each([Role.PROJECT_MANAGER, Role.TEAM_MEMBER])('rejects %s', (role) => {
		expect(() => policy.requireAdmin(actor(role))).toThrow(ForbiddenException);
	});
});
