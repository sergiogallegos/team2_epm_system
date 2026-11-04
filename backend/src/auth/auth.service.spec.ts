import { UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { AuthService } from './auth.service';

/** Verify real signatures and expiration without HTTP or database setup. */
describe('contract 3 token validation', () => {
	const secret = 'unit-test-only-secret-more-than-32-characters';
	const jwt = new JwtService();
	const auth = new AuthService({} as UsersService, jwt, new ConfigService({ JWT_SECRET: secret }));
	const claims = { sub: 'user-id', email: 'member@example.com', isAdmin: false };
	test('accepts a signed, unexpired token', async () => {
		const token = await jwt.signAsync(claims, { secret, expiresIn: '1h' });
		await expect(auth.validateToken(token)).resolves.toEqual({
			userId: claims.sub,
			email: claims.email,
			isAdmin: false,
		});
	});

	test('rejects an expired token', async () => {
		const token = await jwt.signAsync({ ...claims, exp: 1 }, { secret });
		await expect(auth.validateToken(token)).rejects.toThrow(UnauthorizedException);
	});

	test('rejects a token signed with a different key', async () => {
		const token = await jwt.signAsync(claims, { secret: 'another-test-key', expiresIn: '1h' });
		await expect(auth.validateToken(token)).rejects.toThrow(UnauthorizedException);
	});

	test.each([{ isAdmin: 'true' }, { isAdmin: undefined, role: 'ADMIN' }])(
		'rejects a signed token without a boolean admin claim: %o',
		async (claim) => {
			const token = await jwt.signAsync({ ...claims, ...claim }, { secret, expiresIn: '1h' });
			await expect(auth.validateToken(token)).rejects.toThrow(UnauthorizedException);
		},
	);
});
