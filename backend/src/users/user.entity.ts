import {
	Column,
	CreateDateColumn,
	Entity,
	PrimaryGeneratedColumn,
	UpdateDateColumn,
} from 'typeorm';
import { Theme } from '../common/types';

/** Password hashes are excluded from ordinary queries and every public response. */
@Entity('users')
export class User {
	@PrimaryGeneratedColumn('uuid') id!: string;

	@Column() email!: string;

	@Column({ name: 'first_name' }) firstName!: string;

	@Column({ name: 'last_name' }) lastName!: string;

	@Column({ name: 'password_hash', select: false }) passwordHash!: string;

	@Column({ name: 'is_admin', default: false }) isAdmin!: boolean;

	@Column({ name: 'show_email', default: true }) showEmail!: boolean;

	@Column({ type: 'varchar', default: Theme.WHITE }) theme!: Theme;

	@CreateDateColumn({ name: 'created_at' }) createdAt!: Date;

	@UpdateDateColumn({ name: 'updated_at' }) updatedAt!: Date;
}

export interface SafeUser {
	id: string;
	email: string;
	firstName: string;
	lastName: string;
	/** Decision 44: built from the parts for display; it is not stored or entered. */
	fullName: string;
	isAdmin: boolean;
}

/** "First Last". A one-word name from before decision 44 has no last name yet. */
export function displayName(user: Pick<User, 'firstName' | 'lastName'>): string {
	return `${user.firstName} ${user.lastName}`.trim();
}

/** Explicit projection also protects responses after an insert or update. */
export function safeUser(user: User): SafeUser {
	const { id, email, firstName, lastName, isAdmin } = user;

	return { id, email, firstName, lastName, fullName: displayName(user), isAdmin };
}
