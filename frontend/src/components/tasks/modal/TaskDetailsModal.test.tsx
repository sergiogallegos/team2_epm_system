import { cleanup, fireEvent, render, screen } from '@testing-library/react';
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
		role: 'TEAM_MEMBER',
		projectRole: 'MEMBER',
	},
	{
		id: 'other',
		email: 'o@x.com',
		fullName: 'Marco Gutiérrez',
		role: 'TEAM_MEMBER',
		projectRole: 'MANAGER',
	},
];
const SESSION: Session = {
	token: 'token',
	actor: { userId: ME, email: 'me@x.com', fullName: 'Javier Aguilar', role: 'TEAM_MEMBER' },
	profileError: '',
	hasSignedOut: false,
	onSignIn: vi.fn(),
	onSignOut: vi.fn(),
	onProfileChange: vi.fn(),
};

const onMove = vi.fn();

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
				onMove={onMove}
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

describe('TaskDetailsModal for a Member on their own task', () => {
	test('can change status and progress', () => {
		renderModal('MEMBER');
		expect(screen.getByRole('combobox', { name: 'Status' })).toBeTruthy();
		expect((screen.getByLabelText('Progress') as HTMLInputElement).disabled).toBe(false);
	});

	test('explains what they can change', () => {
		renderModal('MEMBER');
		expect(screen.getByText(/you can change the status and progress/)).toBeTruthy();
		expect(screen.getByText('Member · can update')).toBeTruthy();
	});

	test.each(['Task title', 'Start date', 'Due date', 'Duration', 'Estimation'])(
		'cannot edit %s',
		(label) => {
			renderModal('MEMBER');
			expect(screen.queryByLabelText(label)).toBeNull();
		},
	);

	test('cannot edit the description or delete', () => {
		renderModal('MEMBER');
		expect(screen.queryByRole('button', { name: 'Edit' })).toBeNull();
		expect(screen.queryByRole('button', { name: 'Delete' })).toBeNull();
	});
});

describe('TaskDetailsModal for a Member on someone else’s task', () => {
	test('is view only', () => {
		renderModal('MEMBER', { ...TASK, assigneeId: 'other' });
		expect(screen.getByText('Member · view only')).toBeTruthy();
		expect(screen.getByText(/assigned to Marco Gutiérrez/)).toBeTruthy();
		expect(screen.queryByRole('combobox', { name: 'Status' })).toBeNull();
		expect((screen.getByLabelText('Progress') as HTMLInputElement).disabled).toBe(true);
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

	test('a Manager can restore it and cannot use the status picker', () => {
		renderModal('MANAGER', CANCELLED);
		expect(screen.getByRole('button', { name: 'Restore task' })).toBeTruthy();
		expect(screen.queryByRole('combobox', { name: 'Status' })).toBeNull();
		expect(screen.getByText('Dropped')).toBeTruthy();
	});

	test('a Member assigned to it can no longer change anything', () => {
		renderModal('MEMBER', CANCELLED);
		expect(screen.getByText('Member · view only')).toBeTruthy();
		expect((screen.getByLabelText('Progress') as HTMLInputElement).disabled).toBe(true);
		expect(screen.queryByRole('button', { name: 'Restore task' })).toBeNull();
	});
});

describe('TaskDetailsModal status names', () => {
	test('shows the project status name', () => {
		renderModal('MANAGER');
		expect(screen.getByRole('option', { name: 'In Review' })).toBeTruthy();
	});

	test('offers Cancel task to a Manager, not cancelled statuses in the picker', () => {
		renderModal('MANAGER');
		expect(screen.getByRole('button', { name: 'Cancel task' })).toBeTruthy();
		expect(screen.queryByRole('option', { name: 'Dropped' })).toBeNull();
	});
});

describe('TaskDetailsModal Move to', () => {
	test('offers other statuses and reports the choice', () => {
		renderModal('MANAGER');
		const select = screen.getByRole('combobox', { name: 'Move to' });
		expect(select.textContent).toContain('Shipped');
		expect(select.textContent).not.toContain('In Review');
		expect(select.textContent).not.toContain('Dropped');
		fireEvent.change(select, { target: { value: 'done' } });
		expect(onMove).toHaveBeenCalledWith('done');
	});

	test('a Member has it on their own task', () => {
		renderModal('MEMBER');
		expect(screen.getByRole('combobox', { name: 'Move to' })).toBeTruthy();
	});

	test('a Member does not have it on another task', () => {
		renderModal('MEMBER', { ...TASK, assigneeId: 'other' });
		expect(screen.queryByRole('combobox', { name: 'Move to' })).toBeNull();
	});

	test('a cancelled task cannot be moved', () => {
		renderModal('MANAGER', { ...TASK, status: 'CANCELLED', statusId: 'void' });
		expect(screen.queryByRole('combobox', { name: 'Move to' })).toBeNull();
	});
});
