import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { SettingsNav } from './SettingsNav';

afterEach(cleanup);

describe('SettingsNav', () => {
	test.each([
		[true, 'shows'],
		[false, 'hides'],
	])('with project sections %s, it %s them', (hasProject) => {
		render(
			<SettingsNav active="account" hasProject={hasProject} isAdmin={false} onSelect={vi.fn()} />,
		);
		for (const label of ['Project details', 'Task statuses'])
			expect(Boolean(screen.queryByRole('button', { name: label }))).toBe(hasProject);
		// Both groups have a Preferences section: the project's and your own (decision 45).
		expect(screen.getAllByRole('button', { name: 'Preferences' })).toHaveLength(hasProject ? 2 : 1);
		expect(screen.getByRole('button', { name: 'Account' })).toBeTruthy();
	});
});
