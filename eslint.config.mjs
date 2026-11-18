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
		// Long Method guard: a function over 40 lines must be split. Tests are exempt.
		files: ['frontend/src/**/*.{ts,tsx}'],
		ignores: ['frontend/src/**/*.test.{ts,tsx}'],
		rules: {
			'max-lines-per-function': ['error', { max: 40, skipBlankLines: true, skipComments: true }],
		},
	},
);
