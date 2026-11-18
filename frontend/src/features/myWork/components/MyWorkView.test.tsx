import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { HealthLabel, ProjectSummary, Task, TaskStatus } from '../../../types/models';
import { MyWorkView } from './MyWorkView';

const project = (id: string, name: string, status = 'ACTIVE'): ProjectSummary => ({
	id,
	name,
	description: '',
	dueDate: null,
	status,
	memberCount: 3,
	myRole: 'MEMBER',
});

function task(taskNumber: number, status: TaskStatus, dueDate: string, projectId = 'bridge'): Task {
	return {
		id: `t${taskNumber}`,
		projectId,
		taskNumber,
		title: `Task ${taskNumber}`,
		description: '',
		assigneeId: 'me',
		priority: 'MEDIUM',
		startDate: null,
		dueDate,
		progress: 40,
		estimatedHours: null,
		status,
		statusId: 's',
		prevStatusId: null,
	};
}

function renderView(onOpenTask = vi.fn()): typeof onOpenTask {
	render(
		<MemoryRouter>
			<MyWorkView
				tasks={[
					task(12, 'IN_PROGRESS', '2026-11-08'),
					task(15, 'TODO', '2026-11-30', 'scada'),
					task(3, 'DONE', '2026-11-01'),
				]}
				projects={[
					project('bridge', 'Bridge'),
					project('scada', 'SCADA'),
					project('hvac', 'HVAC', 'COMPLETED'),
				]}
				health={
					new Map<string, HealthLabel>([
						['bridge', 'AT RISK'],
						['scada', 'HEALTHY'],
					])
				}
				today="2026-11-10"
				onOpenTask={onOpenTask}
			/>
		</MemoryRouter>,
	);

	return onOpenTask;
}

afterEach(cleanup);

describe('My work', () => {
	test('shows your figures across every project', () => {
		renderView();
		const kpis = within(screen.getByRole('region', { name: 'Key figures' }));
		expect(kpis.getByText('Open').nextSibling?.textContent).toBe('2');
		expect(kpis.getByText('Overdue').nextSibling?.textContent).toBe('1');
		expect(kpis.getByText('Done').nextSibling?.textContent).toBe('1');
	});

	test('needs attention names the project and opens the task', () => {
		const onOpenTask = renderView();
		fireEvent.click(screen.getByText('2 days overdue').closest('button')!);
		expect(onOpenTask).toHaveBeenCalledWith(expect.objectContaining({ id: 't12' }));
		expect(screen.getAllByText(/Bridge · In Progress/).length).toBeGreaterThan(0);
	});

	test('lists each project with its health, and Completed ones as such', () => {
		renderView();
		expect(screen.getByText('AT RISK')).toBeTruthy();
		expect(screen.getByText('HEALTHY')).toBeTruthy();
		expect(screen.getByText('Completed')).toBeTruthy();
	});
});
