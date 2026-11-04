import { ForbiddenException } from '@nestjs/common';
import { PolicyService } from './policy.service';
import { Actor, ProjectRole } from './types';

const policy = new PolicyService();

const actor = (isAdmin: boolean): Actor => ({
	userId: 'member-id',
	email: 'member@example.com',
	isAdmin,
});

const ADMIN = actor(true);
const USER = actor(false);
const MANAGING_ROLES = [ProjectRole.OWNER, ProjectRole.MANAGER];

describe('contract 39 project management', () => {
	test.each(MANAGING_ROLES)('allows a project %s', (projectRole) => {
		expect(() => policy.requireProjectManagement(USER, projectRole)).not.toThrow();
	});

	test('allows the administrator override without membership', () => {
		expect(() => policy.requireProjectManagement(ADMIN, null)).not.toThrow();
	});

	test('rejects a project Member', () => {
		expect(() => policy.requireProjectManagement(USER, ProjectRole.MEMBER)).toThrow(
			ForbiddenException,
		);
	});

	test('rejects a user outside the project', () => {
		expect(() => policy.requireProjectManagement(USER, null)).toThrow(ForbiddenException);
	});
});

describe('contracts 58 and 59 project ownership', () => {
	test('allows the Owner', () => {
		expect(() => policy.requireProjectOwner(USER, ProjectRole.OWNER)).not.toThrow();
	});

	test('allows the administrator override as a Manager', () => {
		expect(() => policy.requireProjectOwner(ADMIN, ProjectRole.MANAGER)).not.toThrow();
	});

	test('rejects a Manager who is not an administrator', () => {
		expect(() => policy.requireProjectOwner(USER, ProjectRole.MANAGER)).toThrow(ForbiddenException);
	});
});

describe('contract 39 project access', () => {
	test.each(Object.values(ProjectRole))('allows a project %s', (projectRole) => {
		expect(() => policy.requireProjectAccess(USER, projectRole)).not.toThrow();
	});

	test('allows the administrator override without membership', () => {
		expect(() => policy.requireProjectAccess(ADMIN, null)).not.toThrow();
	});

	test('rejects a user outside the project', () => {
		expect(() => policy.requireProjectAccess(USER, null)).toThrow(ForbiddenException);
	});
});

describe('contract 20 user management', () => {
	test('allows administrators', () => {
		expect(() => policy.requireAdmin(ADMIN)).not.toThrow();
	});

	test('rejects everyone else', () => {
		expect(() => policy.requireAdmin(USER)).toThrow(ForbiddenException);
	});
});
