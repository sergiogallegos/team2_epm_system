import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { TaskStatusDefinition } from '../../../types/models';
import { TaskStatusMenu } from './TaskStatusMenu';

const statusOf = (id: string, name: string, color: string): TaskStatusDefinition => ({
	id,
	projectId: 'p1',
	name,
	category: 'TODO',
	color,
	isActive: true,
	isDefault: false,
	position: 0,
	taskCount: 0,
});
const TODO = statusOf('s1', 'To Do', '#A6ADB4');
const DONE = statusOf('s2', 'Done', '#12A150');

afterEach(cleanup);

function renderMenu(onManageStatuses?: () => void): { onChange: ReturnType<typeof vi.fn> } {
	const onChange = vi.fn();
	render(
		<TaskStatusMenu
			options={[TODO, DONE]}
			current={TODO}
			label="Status"
			onChange={onChange}
			onManageStatuses={onManageStatuses}
		/>,
	);
	fireEvent.click(screen.getByRole('button', { name: 'Status' }));

	return { onChange };
}

describe('TaskStatusMenu', () => {
	test('marks the current status and gives every option its own color', () => {
		renderMenu();
		const current = screen.getByRole('option', { name: 'To Do' });
		expect(current.getAttribute('aria-selected')).toBe('true');
		expect(current.className).toContain('border-primary');
		expect(screen.getByText('Done', { selector: 'span' }).getAttribute('style')).toContain(
			'rgba(18, 161, 80',
		);
	});

	test('reports a new status and closes', () => {
		const { onChange } = renderMenu();
		fireEvent.click(screen.getByRole('option', { name: 'Done' }));
		expect(onChange).toHaveBeenCalledWith('s2');
		expect(screen.queryByRole('listbox')).toBeNull();
	});

	test('closes on Escape without a change', () => {
		const { onChange } = renderMenu();
		fireEvent.keyDown(screen.getByRole('option', { name: 'To Do' }), { key: 'Escape' });
		expect(screen.queryByRole('listbox')).toBeNull();
		expect(onChange).not.toHaveBeenCalled();
	});

	test('opens on the current status, and arrow keys move between options, wrapping', () => {
		renderMenu();
		const option = (name: string): HTMLElement => screen.getByRole('option', { name });
		expect(document.activeElement).toBe(option('To Do'));
		fireEvent.keyDown(document.activeElement!, { key: 'ArrowDown' });
		expect(document.activeElement).toBe(option('Done'));
		fireEvent.keyDown(document.activeElement!, { key: 'ArrowDown' });
		expect(document.activeElement).toBe(option('To Do'));
		fireEvent.keyDown(document.activeElement!, { key: 'ArrowUp' });
		expect(document.activeElement).toBe(option('Done'));
	});

	test('Esc and Tab close it, return focus to the chip, and do not reach a dialog behind it', () => {
		const onWindowKey = vi.fn();
		window.addEventListener('keydown', onWindowKey);
		const chip = (): HTMLElement => screen.getByRole('button', { name: 'Status' });

		for (const key of ['Escape', 'Tab']) {
			renderMenu();
			fireEvent.keyDown(document.activeElement!, { key });
			expect(screen.queryByRole('listbox')).toBeNull();
			expect(document.activeElement).toBe(chip());
			cleanup();
		}

		window.removeEventListener('keydown', onWindowKey);
		expect(onWindowKey).not.toHaveBeenCalled();
	});

	test('offers Manage statuses only when given', () => {
		const onManageStatuses = vi.fn();
		renderMenu(onManageStatuses);
		fireEvent.click(screen.getByRole('button', { name: 'Manage statuses' }));
		expect(onManageStatuses).toHaveBeenCalled();
		cleanup();

		renderMenu();
		expect(screen.queryByRole('button', { name: 'Manage statuses' })).toBeNull();
	});
});
