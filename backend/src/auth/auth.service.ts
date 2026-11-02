import { BadRequestException, Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { Actor, Profile, Role } from '../common/types';
import { UsersService } from '../users/users.service';
import { SafeUser } from '../users/user.entity';
import { LoginDto, RegisterDto } from './auth.dto';

/** CRC AuthService: bcrypt hashing and expiring JWTs stay in this class. */
@Injectable()
export class AuthService {
	private readonly logger = new Logger(AuthService.name);

	constructor(
		private readonly users: UsersService,
		private readonly jwt: JwtService,
		private readonly config: ConfigService,
	) {}

	/** Contract 1: validated credentials become a Team Member account; no hash is returned. */
	async register(dto: RegisterDto): Promise<SafeUser> {
		// bcrypt truncates after 72 bytes, which can be fewer than 72 Unicode characters.
		if (Buffer.byteLength(dto.password, 'utf8') > 72)
			throw new BadRequestException('Password must be at most 72 UTF-8 bytes.');

		const passwordHash = await bcrypt.hash(dto.password, 12);

		return this.users.create({
			email: dto.email,
			fullName: dto.fullName,
			passwordHash,
			role: Role.TEAM_MEMBER,
		});
	}

	/** Contract 6: the name is stored, while identity and role stay those of the verified token. */
	async getProfile(actor: Actor): Promise<Profile> {
		const { fullName } = await this.users.findById(actor.userId);

		return { ...actor, fullName };
	}

	/** Contract 2: only a matching password receives a signed, one-hour access token. */
	async login(dto: LoginDto): Promise<{ accessToken: string }> {
		const user = await this.users.findByEmail(dto.email);

		if (!user || !(await bcrypt.compare(dto.password, user.passwordHash))) {
			this.logger.warn('Login rejected');
			throw new UnauthorizedException('Invalid email or password.');
		}

		this.logger.log(`Login accepted userId=${user.id}`);

		return {
			accessToken: await this.jwt.signAsync(
				{ sub: user.id, email: user.email, role: user.role },
				{ secret: this.config.getOrThrow<string>('JWT_SECRET'), expiresIn: '1h' },
			),
		};
	}

	/** Contract 3: trust only a verified token, including its role, as required by Part 1. */
	async validateToken(token: string): Promise<Actor> {
		try {
			const payload = await this.jwt.verifyAsync<{ sub: string; email: string; role: Role }>(
				token,
				{ secret: this.config.getOrThrow<string>('JWT_SECRET'), algorithms: ['HS256'] },
			);

			if (!payload.sub || !payload.email || !Object.values(Role).includes(payload.role))
				throw new Error('Invalid claims');

			return { userId: payload.sub, email: payload.email, role: payload.role };
		} catch {
			throw new UnauthorizedException('Invalid or expired access token.');
		}
	}
}
