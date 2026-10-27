module.exports = {
	...require('./jest.config.cjs'),
	testMatch: ['<rootDir>/test/**/*.e2e-spec.ts', '<rootDir>/test/**/*.int-spec.ts'],
	testTimeout: 30000,
};
