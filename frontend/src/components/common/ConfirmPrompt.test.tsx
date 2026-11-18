import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { ConfirmPrompt } from './ConfirmPrompt';

function renderPrompt(isBusy = false): { onKeep: () => void; onConfirm: () => void } {
	const onKeep = vi.fn();
	const onConfirm = vi.fn();
	render(
		<ConfirmPrompt
			message="Delete this task permanently?"
			keepLabel="Keep task"
			confirmLabel="Delete task"
			confirmVariant="danger"
			isBusy={isBusy}
			onKeep={onKeep}
			onConfirm={onConfirm}
		/>,
	);

	return { onKeep, onConfirm };
}

const button = (name: string): HTMLButtonElement =>
	screen.getByRole<HTMLButtonElement>('button', { name });

afterEach(cleanup);

describe('ConfirmPrompt', () => {
	test('asks with the caller’s wording and reports each choice', () => {
		const { onKeep, onConfirm } = renderPrompt();
		screen.getByText('Delete this task permanently?');
		fireEvent.click(button('Keep task'));
		expect(onKeep).toHaveBeenCalledOnce();
		fireEvent.click(button('Delete task'));
		expect(onConfirm).toHaveBeenCalledOnce();
	});

	test('while busy, only the safe choice stays available', () => {
		renderPrompt(true);
		expect(button('Delete task').disabled).toBe(true);
		expect(button('Keep task').disabled).toBe(false);
	});
});
