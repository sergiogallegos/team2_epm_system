import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { ErrorBoundary } from './ErrorBoundary';

let isBroken = true;

function Page(): ReactNode {
	if (isBroken) throw new Error('render failed');

	return <p>page</p>;
}

beforeEach(() => {
	isBroken = true;
	// React reports caught render errors to the console; keep the test output readable.
	vi.spyOn(console, 'error').mockImplementation(() => undefined);
});
afterEach(() => {
	cleanup();
	vi.restoreAllMocks();
});

describe('ErrorBoundary', () => {
	test('shows a message instead of a blank page', () => {
		render(
			<ErrorBoundary resetKey="/a">
				<Page />
			</ErrorBoundary>,
		);
		expect(screen.getByRole('alert').textContent).toBe('Something went wrong on this page.');
	});

	test('Try again renders the page again', () => {
		render(
			<ErrorBoundary resetKey="/a">
				<Page />
			</ErrorBoundary>,
		);
		isBroken = false;
		fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
		expect(screen.getByText('page')).toBeTruthy();
	});

	test('moving to another page clears the error', () => {
		const { rerender } = render(
			<ErrorBoundary resetKey="/a">
				<Page />
			</ErrorBoundary>,
		);
		isBroken = false;
		rerender(
			<ErrorBoundary resetKey="/b">
				<Page />
			</ErrorBoundary>,
		);
		expect(screen.getByText('page')).toBeTruthy();
	});
});
