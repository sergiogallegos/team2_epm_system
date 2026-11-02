import js from '@eslint/js';
import ts from 'typescript-eslint';
import hooks from 'eslint-plugin-react-hooks';
import globals from 'globals';

export default ts.config(
	{ ignores: ['**/dist/**', '**/node_modules/**'] },
	js.configs.recommended,
	...ts.configs.recommended,
	{ files: ['**/*.cjs'], rules: { '@typescript-eslint/no-require-imports': 'off' } },
	{
		languageOptions: { globals: { ...globals.node, ...globals.browser, ...globals.jest } },
		rules: { eqeqeq: 'error', 'max-params': ['error', 4] },
	},
	{
		files: ['frontend/src/**/*.{ts,tsx}'],
		plugins: { 'react-hooks': hooks },
		rules: { 'react-hooks/rules-of-hooks': 'error', 'react-hooks/exhaustive-deps': 'error' },
	},
	{
		// Pages awaiting their redesign still exceed the limit, so they are excluded until replaced.
		files: ['frontend/src/**/*.{ts,tsx}'],
		ignores: [
			'frontend/src/**/*.test.{ts,tsx}',
			'frontend/src/pages/MyWorkPage.tsx',
			'frontend/src/pages/ProjectPage.tsx',
			'frontend/src/components/TaskCard.tsx',
			'frontend/src/components/UserSelect.tsx',
		],
		rules: {
			'max-lines-per-function': ['error', { max: 40, skipBlankLines: true, skipComments: true }],
		},
	},
);
