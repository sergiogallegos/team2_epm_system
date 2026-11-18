import { describe, expect, test } from 'vitest';
import {
	formatPercent,
	getAttentionLabel,
	getBarWidth,
	getDashboardSummary,
	getDonutSegments,
} from './dashboard';
import { DashboardMetrics, NeedsAttentionItem } from '../../types/models';

const metrics = (changes: Partial<DashboardMetrics>): DashboardMetrics =>
	({
		pp: 47,
		dg: 1,
		overdue: 1,
		unassigned: 1,
		statusCounts: { todo: 3, inProgress: 2, done: 2 },
		...changes,
	}) as DashboardMetrics;

const item = (changes: Partial<NeedsAttentionItem>): NeedsAttentionItem =>
	({ reason: 'OVERDUE', daysUntilDue: -5, ...changes }) as NeedsAttentionItem;

describe('getDashboardSummary', () => {
	test('reads the fixture with singular tasks', () => {
		expect(getDashboardSummary(metrics({}))).toBe(
			'The project is 47% complete and 1% ahead of plan, with 1 overdue task and 1 unassigned task.',
		);
	});

	test('says behind plan, without a minus sign, and uses plurals', () => {
		expect(getDashboardSummary(metrics({ dg: -9, overdue: 2, unassigned: 0 }))).toBe(
			'The project is 47% complete and 9% behind plan, with 2 overdue tasks and 0 unassigned tasks.',
		);
	});

	test('says on plan at zero', () => {
		expect(getDashboardSummary(metrics({ dg: 0 }))).toContain('complete and on plan, with');
	});
});

describe('formatPercent', () => {
	test('rounds each value, as the fixture shows', () => {
		expect([3, 2, 2].map((count) => formatPercent(count, 7))).toEqual(['43%', '29%', '29%']);
	});

	test('does not divide by zero', () => {
		expect(formatPercent(0, 0)).toBe('0%');
	});
});

describe('getBarWidth', () => {
	test('the largest value fills the track', () => {
		expect(getBarWidth(14, 14)).toBe('100%');
		expect(getBarWidth(7, 14)).toBe('50%');
	});

	test('no hours at all draws nothing', () => {
		expect(getBarWidth(0, 0)).toBe('0%');
	});
});

describe('getAttentionLabel', () => {
	test.each<[Partial<NeedsAttentionItem>, string]>([
		[{ reason: 'OVERDUE', daysUntilDue: -5 }, '5 days overdue'],
		[{ reason: 'OVERDUE', daysUntilDue: -1 }, '1 day overdue'],
		[{ reason: 'DUE_SOON', daysUntilDue: 0 }, 'Due today'],
		[{ reason: 'DUE_SOON', daysUntilDue: 1 }, 'Due in 1 day'],
		[{ reason: 'DUE_SOON', daysUntilDue: 7 }, 'Due in 7 days'],
		[{ reason: 'UNASSIGNED', daysUntilDue: null }, 'Unassigned'],
	])('%j reads %s', (changes, label) => {
		expect(getAttentionLabel(item(changes))).toBe(label);
	});
});

describe('getDonutSegments', () => {
	test('arcs follow one another and fill the circle', () => {
		const segments = getDonutSegments(metrics({}));
		expect(segments.map((segment) => segment.count)).toEqual([3, 2, 2]);
		expect(segments[1].offset).toBeCloseTo(segments[0].length);
		expect(segments[2].offset + segments[2].length).toBeCloseTo(100);
	});

	test('no tasks draws no arcs', () => {
		const empty = metrics({ statusCounts: { todo: 0, inProgress: 0, done: 0 } });
		expect(getDonutSegments(empty).every((segment) => segment.length === 0)).toBe(true);
	});
});
