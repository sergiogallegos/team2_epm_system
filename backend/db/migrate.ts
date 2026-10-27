import 'reflect-metadata';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { DataSource } from 'typeorm';
import { databaseOptions } from './database.config';

/** Applies pending migrations without starting HTTP or seeding accounts. */
async function migrate(): Promise<void> {
	await ConfigModule.forRoot();
	const database = new DataSource(databaseOptions(new ConfigService()));
	await database.initialize();

	try {
		await database.runMigrations({ transaction: 'all' });
	} finally {
		await database.destroy();
	}
}

void migrate().catch((error: unknown) => {
	console.error(error);
	process.exitCode = 1;
});
