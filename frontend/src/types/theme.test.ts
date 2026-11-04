import { afterEach, describe, expect, test } from 'vitest';
import { THEME_OPTIONS, applyTheme, getThemeAttribute } from './theme';

afterEach(() => {
	delete document.documentElement.dataset.theme;
});

describe('decision 45 themes', () => {
	test('maps each theme to the data-theme value themes.css styles', () => {
		expect(THEME_OPTIONS.map((option) => getThemeAttribute(option.theme))).toEqual([
			'white',
			'bone',
			'dark',
			'deep-focus',
			'sage',
		]);
	});

	test('applies a theme to the page, and White when signed out', () => {
		applyTheme('DEEP_FOCUS');
		expect(document.documentElement.dataset.theme).toBe('deep-focus');
		applyTheme(undefined);
		expect(document.documentElement.dataset.theme).toBe('white');
	});
});
