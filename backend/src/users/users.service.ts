import { definedFields, PageDto } from '../common/input.dto';
import {
	BadRequestException,
	ConflictException,
	Injectable,
	NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Actor } from '../common/types';
import { PolicyService } from '../common/policy.service';
import { UpdateProfileDto } from './user.dto';
import { SafeUser, User, safeUser } from './user.entity';

/** CRC UsersService: owns user persistence and safe user projections. */
@Injectable()
export class UsersService {
	constructor(
		@InjectRepository(User) private readonly users: Repository<User>,
		private readonly policy: PolicyService,
	) {}

	/** Decision 8: for Users & roles, so administrators only. Never selects password hashes. */
	async list(actor: Actor, page: PageDto): Promise<SafeUser[]> {
		this.policy.requireAdmin(actor);
		const users = await this.users.find({
			order: { email: 'ASC', id: 'ASC' },
			skip: page.offset,
			take: page.limit,
		});

		return users.map(safeUser);
	}

	/** Contract 7. Postcondition: one user saved, or duplicate email rejected atomically. */
	async create(
		input: Pick<User, 'email' | 'firstName' | 'lastName' | 'passwordHash'>,
	): Promise<SafeUser> {
		try {
			return safeUser(await this.users.save(this.users.create(input)));
		} catch (error: unknown) {
			if (
				error instanceof Error &&
				'driverError' in error &&
				(error.driverError as { code?: string }).code === '23505'
			)
				throw new ConflictException('Email is already registered.');

			throw error;
		}
	}

	/** Contract 8. This is the only lookup that selects a password hash. */
	findByEmail(email: string): Promise<User | null> {
		return this.users
			.createQueryBuilder('user')
			.addSelect('user.passwordHash')
			.where('user.email = :email', { email })
			.getOne();
	}

	/** Contract 9. Postcondition: safe profile or 404. */
	async findById(id: string): Promise<SafeUser> {
		const user = await this.users.findOneBy({ id });

		if (!user) throw new NotFoundException('User not found.');

		return safeUser(user);
	}

	/** Safe profiles for a known set of users, in one query. */
	async findManyById(ids: string[]): Promise<SafeUser[]> {
		const users = await this.users.findBy({ id: In(ids) });

		return users.map(safeUser);
	}

	/** Includes the privacy choice, which ProjectsService applies and never passes on. */
	async findManyForMembers(ids: string[]): Promise<(SafeUser & { showEmail: boolean })[]> {
		const users = await this.users.findBy({ id: In(ids) });

		return users.map((user) => ({ ...safeUser(user), showEmail: user.showEmail }));
	}

	/** Only for the signed-in user's own account screens. */
	async findAccount(id: string): Promise<User> {
		const user = await this.users.findOneBy({ id });

		if (!user) throw new NotFoundException('User not found.');

		return user;
	}

	/** Contract 61. The actor's own ID is the only target, so no one can edit another profile. */
	async updateProfile(actor: Actor, dto: UpdateProfileDto): Promise<SafeUser> {
		await this.users.update(actor.userId, definedFields(dto));

		return this.findById(actor.userId);
	}

	/** Contract 60. AuthService verifies the current password and hashes the new one. */
	async updatePasswordHash(id: string, passwordHash: string): Promise<void> {
		await this.users.update(id, { passwordHash });
	}

	/**
	 * Contract 20, amended by decision 43. Preconditions: admin actor, existing target, and not the
	 * actor, so an administrator can't remove their own access by mistake.
	 */
	async updateAdmin(userId: string, isAdmin: boolean, actor: Actor): Promise<SafeUser> {
		this.policy.requireAdmin(actor);
		await this.findById(userId);

		if (userId === actor.userId)
			throw new BadRequestException("You can't change your own administrator access.");

		await this.users.update(userId, { isAdmin });

		return this.findById(userId);
	}
}
