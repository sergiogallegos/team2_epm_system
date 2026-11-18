import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { ReactNode, useState } from 'react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { ModalShell } from './ModalShell';

function Page({ onClose = vi.fn() }: { onClose?: () => void }): ReactNode {
	const [isOpen, setIsOpen] = useState(false);

	return (
		<>
			<button onClick={() => setIsOpen(true)}>Open</button>
			<button>Behind</button>
			{isOpen && (
				<ModalShell
					label="Dialog"
					className=""
					onClose={() => {
						onClose();
						setIsOpen(false);
					}}
				>
					<button>First</button>
					<button disabled>Disabled</button>
					<button>Last</button>
				</ModalShell>
			)}
		</>
	);
}

function open(): void {
	const opener = screen.getByRole('button', { name: 'Open' });
	opener.focus();
	fireEvent.click(opener);
}

const button = (name: string): HTMLElement => screen.getByRole('button', { name });

afterEach(cleanup);

describe('ModalShell', () => {
	test('Tab from the last control wraps to the first', () => {
		render(<Page />);
		open();
		button('Last').focus();
		fireEvent.keyDown(document.activeElement!, { key: 'Tab' });
		expect(document.activeElement).toBe(button('First'));
	});

	test('Shift+Tab from the first control, or from the dialog itself, wraps to the last', () => {
		render(<Page />);
		open();
		fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Tab', shiftKey: true });
		expect(document.activeElement).toBe(button('Last'));
		button('First').focus();
		fireEvent.keyDown(document.activeElement!, { key: 'Tab', shiftKey: true });
		expect(document.activeElement).toBe(button('Last'));
	});

	test('closing with Esc returns focus to the button that opened it', () => {
		const onClose = vi.fn();
		render(<Page onClose={onClose} />);
		open();
		expect(document.activeElement).toBe(screen.getByRole('dialog'));
		fireEvent.keyDown(window, { key: 'Escape' });
		expect(onClose).toHaveBeenCalledOnce();
		expect(screen.queryByRole('dialog')).toBeNull();
		expect(document.activeElement).toBe(button('Open'));
	});
});
