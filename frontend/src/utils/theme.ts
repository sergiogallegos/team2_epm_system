import { Theme } from '../types/models';

/** The data-theme value themes.css styles, such as deep-focus for DEEP_FOCUS. */
export function getThemeAttribute(theme: Theme): string {
	return theme.toLowerCase().replace('_', '-');
}

/** Sets the signed-in user's theme on the page; signed out, the page is White again. */
export function applyTheme(theme: Theme | undefined): void {
	document.documentElement.dataset.theme = getThemeAttribute(theme ?? 'WHITE');
}

export interface ThemeOption {
	theme: Theme;
	name: string;
	description: string;
}

/** The choices in Settings > Preferences, in the order shown. */
export const THEME_OPTIONS: ThemeOption[] = [
	{ theme: 'WHITE', name: 'White', description: 'Crisp, bright and neutral.' },
	{ theme: 'BONE', name: 'Bone', description: 'Warm off-white that softens glare.' },
	{ theme: 'DARK', name: 'Dark', description: 'Soft charcoal for low-light work.' },
	{
		theme: 'DEEP_FOCUS',
		name: 'Deep Focus',
		description: 'Quiet navy built for sustained concentration.',
	},
	{ theme: 'SAGE', name: 'Sage', description: 'Calm green neutrals for relaxed daytime focus.' },
];
