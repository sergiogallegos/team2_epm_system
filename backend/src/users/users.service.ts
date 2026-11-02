import { PageDto } from '../common/input.dto';
import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Actor, Role } from '../common/types';
import { PolicyService } from '../common/policy.service';
import { SafeUser, User, safeUser } from './user.entity';

/** CRC UsersService: owns user persistence and safe user projections. */
@Injectable()
export class UsersService {
	constructor(
		@InjectRepository(User) private readonly users: Repository<User>,
		private readonly policy: PolicyService,
	) {}

	/** Management-only directory for user pickers; never selects password hashes. */
	async list(actor: Actor, page: PageDto): Promise<SafeUser[]> {
		this.policy.requireManager(actor);
		const users = await this.users.find({
			order: { email: 'ASC', id: 'ASC' },
			skip: page.offset,
			take: page.limit,
		});

		return users.map(safeUser);
	}

	/** Contract 7. Postcondition: one user saved, or duplicate email rejected atomically. */
	async create(
		input: Pick<User, 'email' | 'fullName' | 'passwordHash' | 'role'>,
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

	/** Contract 20. Preconditions: admin actor and existing target. */
	async updateRole(userId: string, role: Role, actor: Actor): Promise<SafeUser> {
		this.policy.requireAdmin(actor);
		await this.findById(userId);
		await this.users.update(userId, { role });

		return this.findById(userId);
	}
}
