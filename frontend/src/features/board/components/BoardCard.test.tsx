import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { Task, TaskPriority } from '../../../types/models';
import { BoardCard } from './BoardCard';

const TASK: Task = {
	id: 't1',
	projectId: 'p1',
	taskNumber: 7,
	title: 'Scour assessment',
	description: '',
	assigneeId: null,
	priority: 'MEDIUM',
	startDate: '2026-11-02',
	dueDate: '2026-11-06',
	progress: 60,
	estimatedHours: 6,
	status: 'IN_PROGRESS',
	statusId: 'doing',
	prevStatusId: null,
};
const renderCard = (priority: TaskPriority = 'MEDIUM', canMove = true): HTMLElement => {
	render(
		<BoardCard
			task={{ ...TASK, priority }}
			assigneeName={null}
			color="#0070C9"
			canMove={canMove}
			isDragging={false}
			onPointerDown={vi.fn()}
			onOpen={vi.fn()}
		/>,
	);

	return screen.getByRole('button', { name: 'Task 7: Scour assessment' });
};

afterEach(cleanup);

describe('BoardCard', () => {
	test.each([
		['HIGH', 'High'],
		['LOW', 'Low'],
	] as const)('shows %s priority', (priority, label) => {
		renderCard(priority);
		expect(screen.getByText(label)).toBeTruthy();
	});

	test('leaves Medium priority off the card', () => {
		renderCard();
		expect(screen.queryByText('Medium')).toBeNull();
	});

	test('shows the duration in working days instead of hours or days left', () => {
		renderCard();
		expect(screen.getByText('5d').closest('[title]')?.getAttribute('title')).toBe(
			'Duration (working days)',
		);
		expect(screen.queryByText('6h')).toBeNull();
		expect(screen.queryByText(/left|overdue/)).toBeNull();
	});

	test('the progress border has the status color and length', () => {
		renderCard();
		const bar = screen.getByTitle('Progress 60%');
		expect(bar.style.width).toBe('60%');
		expect(bar.style.backgroundColor).toBe('rgb(0, 112, 201)');
	});

	test('a card you may move shows the grab cursor', () => {
		expect(renderCard().className).toContain('cursor-grab');
	});

	test('a card you may not move is only clickable', () => {
		expect(renderCard('MEDIUM', false).className).not.toContain('cursor-grab');
	});

	test('Enter opens the task', () => {
		const onOpen = vi.fn();
		render(
			<BoardCard
				task={TASK}
				assigneeName={null}
				color="#0070C9"
				canMove
				isDragging={false}
				onPointerDown={vi.fn()}
				onOpen={onOpen}
			/>,
		);
		fireEvent.keyDown(screen.getByRole('button'), { key: 'Enter' });
		expect(onOpen).toHaveBeenCalled();
	});
});
