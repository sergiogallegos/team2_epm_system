module.exports = {
	testMatch: ['<rootDir>/src/**/*.spec.ts'],
	transform: {
		'^.+\\.ts$': [
			'ts-jest',
			{
				tsconfig: {
					module: 'CommonJS',
					moduleResolution: 'Node10',
					ignoreDeprecations: '6.0',
					strict: true,
					experimentalDecorators: true,
					emitDecoratorMetadata: true,
					esModuleInterop: true,
				},
			},
		],
	},
	testEnvironment: 'node',
};
