import { UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { Role } from '../common/types';
import { AuthService } from './auth.service';

/** Verify real signatures and expiration without HTTP or database setup. */
describe('contract 3 token validation', () => {
	const secret = 'unit-test-only-secret-more-than-32-characters';
	const jwt = new JwtService();
	const auth = new AuthService({} as UsersService, jwt, new ConfigService({ JWT_SECRET: secret }));
	const claims = { sub: 'user-id', email: 'member@example.com', role: Role.TEAM_MEMBER };
	test('accepts a signed, unexpired token', async () => {
		const token = await jwt.signAsync(claims, { secret, expiresIn: '1h' });
		await expect(auth.validateToken(token)).resolves.toEqual({
			userId: claims.sub,
			email: claims.email,
			role: claims.role,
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

	test('rejects an unknown role even in a signed token', async () => {
		const token = await jwt.signAsync({ ...claims, role: 'OWNER' }, { secret, expiresIn: '1h' });
		await expect(auth.validateToken(token)).rejects.toThrow(UnauthorizedException);
	});
});
