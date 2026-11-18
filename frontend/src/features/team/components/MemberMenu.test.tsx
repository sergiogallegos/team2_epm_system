import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { MemberMenu } from './MemberMenu';

const trigger = (): HTMLElement => screen.getByRole('button', { name: 'Actions for Ana Ruiz' });

function renderMenu(): { onChangeRole: () => void } {
	const onChangeRole = vi.fn();
	render(
		<MemberMenu memberName="Ana Ruiz" canRemove onChangeRole={onChangeRole} onRemove={vi.fn()} />,
	);

	return { onChangeRole };
}

afterEach(cleanup);

describe('MemberMenu keyboard use', () => {
	test('opening focuses the first action', () => {
		renderMenu();
		fireEvent.click(trigger());
		expect(trigger().getAttribute('aria-expanded')).toBe('true');
		expect(document.activeElement).toBe(
			screen.getByRole('button', { name: 'Change project role' }),
		);
	});

	test('Esc closes it and returns focus to the button, without reaching a dialog behind it', () => {
		const onWindowEscape = vi.fn();
		window.addEventListener('keydown', onWindowEscape);
		renderMenu();
		fireEvent.click(trigger());
		fireEvent.keyDown(document.activeElement!, { key: 'Escape' });
		window.removeEventListener('keydown', onWindowEscape);

		expect(screen.queryByRole('button', { name: 'Change project role' })).toBeNull();
		expect(document.activeElement).toBe(trigger());
		expect(onWindowEscape).not.toHaveBeenCalled();
	});

	test('choosing an action closes the menu and runs it', () => {
		const { onChangeRole } = renderMenu();
		fireEvent.click(trigger());
		fireEvent.click(screen.getByRole('button', { name: 'Change project role' }));
		expect(onChangeRole).toHaveBeenCalledOnce();
		expect(trigger().getAttribute('aria-expanded')).toBe('false');
	});
});
