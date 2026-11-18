import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { DashboardMetrics } from '../../../types/models';
import { DashboardView } from './DashboardView';

/** The acceptance fixture for 2026-11-01. */
const FIXTURE: DashboardMetrics = {
	pp: 47,
	planned: 46,
	dg: 1,
	spi: 1.02,
	proy: '2026-11-18',
	health: 90,
	startDate: '2026-10-19',
	endDate: '2026-11-20',
	hasEnoughData: true,
	healthLabel: 'HEALTHY',
	overdue: 1,
	dueIn7Days: 0,
	unassigned: 1,
	statusCounts: { todo: 3, inProgress: 2, done: 2 },
	priorityCounts: { high: 2, medium: 1, low: 2 },
	workload: [
		{ userId: 'a', fullName: 'Areli Chacón', openTasks: 1, hoursLeft: 2 },
		{ userId: 'm', fullName: 'Marco Gutiérrez', openTasks: 2, hoursLeft: 14 },
		{ userId: null, fullName: null, openTasks: 1, hoursLeft: 6 },
	],
	needsAttention: [
		{
			id: 't5',
			taskNumber: 5,
			title: 'Check expansion joints',
			assigneeName: 'Marco Gutiérrez',
			progress: 40,
			dueDate: '2026-10-27',
			reason: 'OVERDUE',
			daysUntilDue: -5,
		},
		{
			id: 't4',
			taskNumber: 4,
			title: 'Draft audit summary',
			assigneeName: null,
			progress: 0,
			dueDate: '2026-11-20',
			reason: 'UNASSIGNED',
			daysUntilDue: 19,
		},
	],
	updatedAt: '2026-11-01T12:00:00.000Z',
};

const onOpenTask = vi.fn();

function renderView(changes: Partial<DashboardMetrics> = {}): void {
	render(
		<MemoryRouter>
			<DashboardView
				projectName="Bridge"
				metrics={{ ...FIXTURE, ...changes }}
				onOpenTask={onOpenTask}
			/>
		</MemoryRouter>,
	);
}

afterEach(() => {
	cleanup();
	vi.clearAllMocks();
});

describe('DashboardView', () => {
	test('shows the fixture health and summary', () => {
		renderView();
		screen.getByText('90');
		screen.getByText('HEALTHY');
		screen.getByText(
			'The project is 47% complete and 1% ahead of plan, with 1 overdue task and 1 unassigned task.',
		);
		screen.getByText('Done 47%');
		screen.getByText('Planned by today 46%');
	});

	test('places the planned marker at Planned %', () => {
		renderView();
		const marker = document.querySelector<HTMLElement>('[data-planned-marker]');
		expect(marker?.style.left).toBe('46%');
	});

	test('shows the fixture KPIs', () => {
		renderView();
		const kpis = within(screen.getByRole('region', { name: 'Key figures' }));
		kpis.getByText('Nov 20');
		kpis.getByText('+1%');
		kpis.getByText('1.02');
		kpis.getByText('Latest due date · 2026');
	});

	test('shows the fixture status counts and percentages', () => {
		renderView();
		expect(screen.getAllByText('29%')).toHaveLength(2);
		screen.getByText('43%');
		screen.getByText('7');
	});

	test('shows workload, scaling bars to the most hours, with an Unassigned row', () => {
		renderView();
		screen.getByText('2 open · 14h');
		const row = screen.getByText('Areli Chacón').closest('li');
		const bar = row?.querySelector<HTMLElement>('.bg-primary');
		expect(parseFloat(bar?.style.width ?? '')).toBeCloseTo((2 / 14) * 100);
		screen.getByText('Unassigned', { selector: 'span.text-muted' });
	});

	test('opens the Task modal from needs attention', () => {
		renderView();
		screen.getByText('5 days overdue');
		fireEvent.click(screen.getByRole('button', { name: /Check expansion joints/ }));
		expect(onOpenTask).toHaveBeenCalledWith('t5');
	});

	test('says so when nothing needs attention', () => {
		renderView({ needsAttention: [] });
		screen.getByText('Nothing needs attention right now.');
	});

	test('shows behind plan in the deviation', () => {
		renderView({ dg: -9, spi: 0.81 });
		const kpis = within(screen.getByRole('region', { name: 'Key figures' }));
		expect(kpis.getByText('−9%').className).toContain('text-danger');
		kpis.getByText('Behind schedule');
	});

	test('with too little data, shows the empty state and a way to the List', () => {
		renderView({ hasEnoughData: false });
		screen.getByText('Not enough data yet');
		screen.getByRole('button', { name: 'Go to List' });
		expect(screen.queryByText('HEALTHY')).toBeNull();
	});
});
