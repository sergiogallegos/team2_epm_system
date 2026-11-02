import 'reflect-metadata';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { databaseOptions } from './database.config';
import { User } from '../src/users/user.entity';
import { Role } from '../src/common/types';

/** Creates the initial administrator once; reruns never change existing credentials or roles. */
async function seed(): Promise<void> {
	await ConfigModule.forRoot();
	const config = new ConfigService();
	const email = config.getOrThrow<string>('SEED_ADMIN_EMAIL').trim().toLowerCase();
	const password = config.getOrThrow<string>('SEED_ADMIN_PASSWORD');
	const fullName = config.get<string>('SEED_ADMIN_NAME')?.trim() || 'Administrator';

	if (password.length < 8 || Buffer.byteLength(password) > 72 || password.startsWith('replace-'))
		throw new Error('Set a unique seed password of 8–72 UTF-8 bytes.');

	const database = await new DataSource(databaseOptions(config)).initialize();

	try {
		const passwordHash = await bcrypt.hash(password, 12);
		await database
			.getRepository(User)
			.createQueryBuilder()
			.insert()
			.values({ email, fullName, passwordHash, role: Role.ADMIN })
			.orIgnore()
			.execute();

		console.log('Initial administrator seed complete. Existing accounts were preserved.');
	} finally {
		await database.destroy();
	}
}

void seed().catch((error: unknown) => {
	console.error(error);
	process.exitCode = 1;
});
