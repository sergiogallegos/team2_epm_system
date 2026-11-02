import {
	Column,
	CreateDateColumn,
	Entity,
	PrimaryGeneratedColumn,
	UpdateDateColumn,
} from 'typeorm';
import { Role } from '../common/types';

/** Password hashes are excluded from ordinary queries and every public response. */
@Entity('users')
export class User {
	@PrimaryGeneratedColumn('uuid') id!: string;

	@Column() email!: string;

	@Column({ name: 'full_name' }) fullName!: string;

	@Column({ name: 'password_hash', select: false }) passwordHash!: string;

	@Column({ type: 'varchar' }) role!: Role;

	@Column({ name: 'show_email', default: true }) showEmail!: boolean;

	@CreateDateColumn({ name: 'created_at' }) createdAt!: Date;

	@UpdateDateColumn({ name: 'updated_at' }) updatedAt!: Date;
}

export interface SafeUser {
	id: string;
	email: string;
	fullName: string;
	role: Role;
}

/** Explicit projection also protects responses after an insert or update. */
export function safeUser(user: User): SafeUser {
	return { id: user.id, email: user.email, fullName: user.fullName, role: user.role };
}
