import { describe, expect, test } from 'vitest';
import { ProjectMember } from '../../types/models';
import {
	countOpenTasks,
	filterMembers,
	formatCooldown,
	formatRemovalWarning,
	getCooldownSeconds,
	getInviteLink,
} from './team';

const member = (fullName: string, email: string): ProjectMember => ({
	id: email,
	fullName,
	email,
	isAdmin: false,
	projectRole: 'MEMBER',
});
const MEMBERS = [member('Areli Chacón', 'a.chacon@example.com'), member('Marco G', 'mg@test.org')];
const LINK_TIME = Date.UTC(2026, 10, 2, 12);
const LAST_LINK = new Date(LINK_TIME).toISOString();

describe('filterMembers', () => {
	test('matches a name or an email, ignoring case and spaces', () => {
		expect(filterMembers(MEMBERS, ' areli ')).toEqual([MEMBERS[0]]);
		expect(filterMembers(MEMBERS, 'TEST.ORG')).toEqual([MEMBERS[1]]);
	});

	test('keeps everyone with an empty search', () => {
		expect(filterMembers(MEMBERS, '')).toEqual(MEMBERS);
	});
});

describe('countOpenTasks', () => {
	test('finds the person and defaults to 0', () => {
		const counts = [{ assigneeId: 'u1', count: 3 }];
		expect(countOpenTasks(counts, 'u1')).toBe(3);
		expect(countOpenTasks(counts, 'u2')).toBe(0);
	});
});

describe('getInviteLink', () => {
	test('builds the public route', () => {
		expect(getInviteLink('abc', 'https://epms.test')).toBe('https://epms.test/invite/abc');
	});
});

describe('cooldown', () => {
	test.each([
		[0, 60],
		[15_000, 45],
		[59_500, 1],
		[60_000, 0],
		[120_000, 0],
		[-30_000, 60],
	])('%i ms after the link leaves %i seconds', (elapsed, seconds) => {
		expect(getCooldownSeconds(LAST_LINK, LINK_TIME + elapsed)).toBe(seconds);
	});

	test('formats as the specified countdown', () => {
		expect(formatCooldown(45)).toBe('0:45');
		expect(formatCooldown(60)).toBe('1:00');
		expect(formatCooldown(5)).toBe('0:05');
	});
});

describe('formatRemovalWarning', () => {
	test('uses the singular and the plural', () => {
		expect(formatRemovalWarning('Bridge', 1)).toBe(
			"They'll lose access to Bridge. 1 open task assigned to them will become unassigned. Their account stays active.",
		);
		expect(formatRemovalWarning('Bridge', 0)).toContain('0 open tasks');
	});
});
