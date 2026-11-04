import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, test } from 'vitest';
import { Project, ProjectMetrics } from '../../types/models';
import { BottomBar } from './BottomBar';

const PROJECT: Project = {
	id: 'p1',
	name: 'Bridge',
	description: '',
	dueDate: '2026-11-30',
	status: 'ACTIVE',
};
const METRICS: ProjectMetrics = {
	pp: 47,
	planned: 46,
	dg: 1,
	spi: 1.02,
	proy: '2026-11-18',
	health: 90,
	startDate: '2026-10-19',
	endDate: '2026-11-20',
};

afterEach(cleanup);

describe('BottomBar', () => {
	test('shows the fixture values', () => {
		render(<BottomBar project={PROJECT} metrics={METRICS} />);
		expect(screen.getByText('Oct 19 – Nov 20')).toBeTruthy();
		expect(screen.getByText('47%')).toBeTruthy();
		expect(screen.getByText('+1%').className).toContain('text-success');
		expect(screen.getByText('1.02').className).toContain('text-success');
		expect(screen.getByText('Nov 18, 2026')).toBeTruthy();
	});

	test('shows the date range with its full dates in the tooltip and no status or due date', () => {
		render(<BottomBar project={PROJECT} metrics={METRICS} />);
		const range = screen.getByText('Oct 19 – Nov 20').parentElement;
		expect(range?.className).toContain('cursor-help');
		expect(range?.querySelector('[role="tooltip"]')?.textContent).toContain('Project duration');
		expect(range?.textContent).toContain('Oct 19, 2026 – Nov 20, 2026');
		expect(screen.queryByText('ACTIVE')).toBeNull();
		expect(screen.queryByText('DUE')).toBeNull();
	});

	test('marks the late projection badge in red', () => {
		render(<BottomBar project={PROJECT} metrics={{ ...METRICS, proy: '2026-12-01' }} />);
		expect(screen.getByText('Dec 1, 2026').className).toContain('bg-danger-bg');
	});

	test('shows behind-plan values in red with a real minus sign', () => {
		render(<BottomBar project={PROJECT} metrics={{ ...METRICS, dg: -4, spi: 0.9 }} />);
		expect(screen.getByText('−4%').className).toContain('text-danger');
		expect(screen.getByText('0.90').className).toContain('text-danger');
	});

	test('shows NO DATES and no projection without dates', () => {
		const metrics = { ...METRICS, proy: null, startDate: null, endDate: null };
		render(<BottomBar project={PROJECT} metrics={metrics} />);
		expect(screen.getByText('NO DATES')).toBeTruthy();
		expect(screen.getByText('PROY').querySelector('strong')?.textContent).toBe('—');
	});

	test('shows placeholders while loading', () => {
		render(<BottomBar project={PROJECT} metrics={null} />);
		expect(screen.queryByText('NO DATES')).toBeNull();
		expect(screen.getByText('SPI').querySelector('strong')?.textContent).toBe('—');
	});

	test.each([
		['PP', 'Weighted Progress (PP)', 'Σ (Progress × Duration) / Total Duration'],
		['DG', 'Global Deviation (DG)', 'Actual % − Planned %'],
		['SPI', 'Schedule Performance Index (SPI)', 'Earned Value (EV) / Planned Value (PV)'],
		['PROY', 'Projected End (PROY)', 'Today + (Remaining Work / SPI)'],
	])('%s has a help cursor and a tooltip with its formula', (label, title, formula) => {
		render(<BottomBar project={PROJECT} metrics={METRICS} />);
		const metric = screen.getByText(label);
		expect(metric.className).toContain('cursor-help');
		expect(metric.querySelector('[role="tooltip"]')?.textContent).toContain(title);
		expect(metric.querySelector('[role="tooltip"]')?.textContent).toContain(formula);
	});

	test('warns only when the projection is later than the project due date', () => {
		const { rerender } = render(<BottomBar project={PROJECT} metrics={METRICS} />);
		expect(screen.queryByText('Later than the project due date.')).toBeNull();

		rerender(<BottomBar project={PROJECT} metrics={{ ...METRICS, proy: '2026-12-01' }} />);

		expect(screen.getByText('Later than the project due date.')).toBeTruthy();
	});

	test('expands on phones', () => {
		render(<BottomBar project={PROJECT} metrics={METRICS} />);
		fireEvent.click(screen.getByRole('button', { name: 'More' }));
		expect(screen.getByRole('button', { name: 'Less' })).toBeTruthy();
	});
});
