import { ForbiddenException } from '@nestjs/common';
import { PolicyService } from './policy.service';
import { Actor, Role } from './types';

const policy = new PolicyService();

const actor = (role: Role): Actor => ({ userId: 'member-id', email: 'member@example.com', role });

describe('management contracts', () => {
	test.each([Role.ADMIN, Role.PROJECT_MANAGER])(
		'allows %s to manage projects and tasks',
		(role) => {
			expect(() => policy.requireManager(actor(role))).not.toThrow();
		},
	);

	test('rejects Team Members from management', () => {
		expect(() => policy.requireManager(actor(Role.TEAM_MEMBER))).toThrow(ForbiddenException);
	});
});

describe('contract 28 status permission', () => {
	test('allows the assigned member', () => {
		expect(() => policy.requireTaskEditor(actor(Role.TEAM_MEMBER), 'member-id')).not.toThrow();
	});

	test('rejects an unrelated member', () => {
		expect(() => policy.requireTaskEditor(actor(Role.TEAM_MEMBER), 'other-id')).toThrow(
			ForbiddenException,
		);
	});

	test('rejects a member editing an unassigned task', () => {
		expect(() => policy.requireTaskEditor(actor(Role.TEAM_MEMBER), null)).toThrow(
			ForbiddenException,
		);
	});

	test.each([Role.ADMIN, Role.PROJECT_MANAGER])(
		'allows %s to update an unassigned task',
		(role) => {
			expect(() => policy.requireTaskEditor(actor(role), null)).not.toThrow();
		},
	);
});

describe('contract 20 role assignment', () => {
	test('allows administrators', () => {
		expect(() => policy.requireAdmin(actor(Role.ADMIN))).not.toThrow();
	});

	test.each([Role.PROJECT_MANAGER, Role.TEAM_MEMBER])('rejects %s', (role) => {
		expect(() => policy.requireAdmin(actor(role))).toThrow(ForbiddenException);
	});
});
