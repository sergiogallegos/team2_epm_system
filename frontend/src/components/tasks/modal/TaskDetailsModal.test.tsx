import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { Session, SessionContext } from '../../../hooks/useSession';
import {
	ProjectMember,
	ProjectRole,
	ProjectSummary,
	Task,
	TaskStatusDefinition,
} from '../../../types/models';
import { TaskDetailsModal } from './TaskDetailsModal';

vi.mock('../../../api/tasks', () => ({ updateTask: vi.fn() }));

const ME = 'me';
const TASK: Task = {
	id: 't1',
	projectId: 'p1',
	taskNumber: 1,
	title: 'Inspect bearing pads',
	description: 'Photograph wear.',
	assigneeId: ME,
	priority: 'HIGH',
	startDate: '2026-10-26',
	dueDate: '2026-11-13',
	progress: 60,
	estimatedHours: 16,
	status: 'IN_PROGRESS',
	statusId: 'doing',
	prevStatusId: null,
};
const statusOf = (id: string, name: string, category: Task['status']): TaskStatusDefinition => ({
	id,
	projectId: 'p1',
	name,
	category,
	color: '#0070C9',
	isActive: true,
	isDefault: false,
	position: 0,
	taskCount: 0,
});
const STATUSES = [
	statusOf('doing', 'In Review', 'IN_PROGRESS'),
	statusOf('void', 'Dropped', 'CANCELLED'),
	statusOf('done', 'Shipped', 'DONE'),
];
const MEMBERS: ProjectMember[] = [
	{
		id: ME,
		email: 'me@x.com',
		fullName: 'Javier Aguilar',
		isAdmin: false,
		projectRole: 'MEMBER',
	},
	{
		id: 'other',
		email: 'o@x.com',
		fullName: 'Marco Gutiérrez',
		isAdmin: false,
		projectRole: 'MANAGER',
	},
];
const SESSION: Session = {
	token: 'token',
	actor: {
		userId: ME,
		email: 'me@x.com',
		firstName: 'Javier',
		lastName: 'Aguilar',
		fullName: 'Javier Aguilar',
		isAdmin: false,
	},
	profileError: '',
	hasSignedOut: false,
	onSignIn: vi.fn(),
	onSignOut: vi.fn(),
	onProfileChange: vi.fn(),
};

function renderModal(myRole: ProjectRole, task = TASK): void {
	const project: ProjectSummary = {
		id: 'p1',
		name: 'Bridge inspection',
		description: '',
		dueDate: null,
		status: 'ACTIVE',
		memberCount: 2,
		myRole,
	};
	render(
		<SessionContext.Provider value={SESSION}>
			<TaskDetailsModal
				task={task}
				project={project}
				members={MEMBERS}
				statuses={STATUSES}
				onToggleCancel={vi.fn()}
				onPrevious={null}
				onNext={null}
				onTaskChange={vi.fn()}
				onDelete={vi.fn()}
				onClose={vi.fn()}
			/>
		</SessionContext.Provider>,
	);
}

afterEach(cleanup);

describe('TaskDetailsModal for a Member', () => {
	test.each([
		['their own task', TASK],
		['someone else’s task', { ...TASK, assigneeId: 'other' }],
	])('can edit every field on %s', (_case, task) => {
		renderModal('MEMBER', task);
		for (const label of ['Task title', 'Start date', 'Due date', 'Duration', 'Estimation'])
			expect(screen.getByLabelText(label)).toBeTruthy();
		expect(screen.getByRole('button', { name: 'Status' })).toBeTruthy();
		expect(screen.getByRole('button', { name: 'Edit' })).toBeTruthy();
		expect((screen.getByLabelText('Progress') as HTMLInputElement).disabled).toBe(false);
	});

	test('cannot delete, and sees no Member notice or role chip', () => {
		renderModal('MEMBER');
		expect(screen.queryByRole('button', { name: 'Delete' })).toBeNull();
		expect(screen.getByText('Delete is available to Owners and Managers only')).toBeTruthy();
		expect(screen.queryByText(/Member ·|As a Member|You're a Member/)).toBeNull();
	});
});

describe('TaskDetailsModal for a Manager', () => {
	test.each(['Task title', 'Start date', 'Due date', 'Duration', 'Estimation'])(
		'can edit %s',
		(label) => {
			renderModal('MANAGER');
			expect(screen.getByLabelText(label)).toBeTruthy();
		},
	);

	test('can edit the description and delete, with no Member notice', () => {
		renderModal('MANAGER');
		expect(screen.getByRole('button', { name: 'Edit' })).toBeTruthy();
		expect(screen.getByRole('button', { name: 'Delete' })).toBeTruthy();
		expect(screen.queryByText(/As a Member|You're a Member/)).toBeNull();
	});

	test('shows the duration in working days', () => {
		renderModal('MANAGER');
		expect((screen.getByLabelText('Duration') as HTMLInputElement).value).toBe('15');
	});
});

describe('TaskDetailsModal for a cancelled task', () => {
	const CANCELLED: Task = { ...TASK, status: 'CANCELLED', statusId: 'void', prevStatusId: 'doing' };

	test('a Manager can restore it with the button or by choosing another status', () => {
		renderModal('MANAGER', CANCELLED);
		expect(screen.getByRole('button', { name: 'Restore task' })).toBeTruthy();
		fireEvent.click(screen.getByRole('button', { name: 'Status' }));
		expect(screen.getByRole('option', { name: 'In Review' })).toBeTruthy();
		expect(screen.getByRole('option', { name: 'Dropped' }).getAttribute('aria-selected')).toBe(
			'true',
		);
	});

	test('a Member can restore it too', () => {
		renderModal('MEMBER', CANCELLED);
		expect(screen.getByRole('button', { name: 'Restore task' })).toBeTruthy();
		fireEvent.click(screen.getByRole('button', { name: 'Status' }));
		expect(screen.getByRole('option', { name: 'In Review' })).toBeTruthy();
	});
});

describe('TaskDetailsModal status names', () => {
	test('shows the project status name', () => {
		renderModal('MANAGER');
		fireEvent.click(screen.getByRole('button', { name: 'Status' }));
		expect(screen.getByRole('option', { name: 'In Review' })).toBeTruthy();
	});

	test('a Manager cancels from the status picker; there is no Cancel task button', () => {
		renderModal('MANAGER');
		expect(screen.queryByRole('button', { name: 'Cancel task' })).toBeNull();
		expect(screen.queryByRole('button', { name: 'Restore task' })).toBeNull();
		fireEvent.click(screen.getByRole('button', { name: 'Status' }));
		const listbox = screen.getByRole('listbox', { name: 'Status' });
		const options = within(listbox)
			.getAllByRole('option')
			.map((option) => option.textContent);
		expect(options).toEqual(['In Review', 'Shipped', 'Dropped']);
	});

	test('a Member can cancel from the status picker too', () => {
		renderModal('MEMBER');
		fireEvent.click(screen.getByRole('button', { name: 'Status' }));
		expect(screen.getByRole('option', { name: 'Dropped' })).toBeTruthy();
	});
});

describe('TaskDetailsModal footer', () => {
	test('has no Move to picker', () => {
		renderModal('MANAGER');
		expect(screen.queryByRole('combobox', { name: 'Move to' })).toBeNull();
	});
});
