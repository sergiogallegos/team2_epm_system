import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, test } from 'vitest';
import { Select } from './Select';

afterEach(cleanup);

describe('Select', () => {
	test('removes the native arrow and draws its own', () => {
		const { container } = render(
			<Select aria-label="Role">
				<option>Member</option>
			</Select>,
		);
		expect(screen.getByRole('combobox', { name: 'Role' }).className).toContain('appearance-none');
		expect(container.querySelector('svg')).toBeTruthy();
	});

	test('the chevron never blocks clicks on the select', () => {
		const { container } = render(<Select aria-label="Role" />);
		expect(container.querySelector('svg')?.parentElement?.className).toContain(
			'pointer-events-none',
		);
	});

	test('passes attributes to the native select', () => {
		render(<Select aria-label="Role" disabled name="role" />);
		const select = screen.getByRole('combobox', { name: 'Role' }) as HTMLSelectElement;
		expect(select.disabled).toBe(true);
		expect(select.name).toBe('role');
	});
});
