import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';
import { configureApp } from './configure-app';

/** Local development binds to loopback. Public deployments require an HTTPS proxy. */
async function bootstrap(): Promise<void> {
	const app = await NestFactory.create(AppModule);
	configureApp(app);
	app.enableShutdownHooks();
	await app.listen(app.get(ConfigService).get<number>('PORT', 3000), '127.0.0.1');
}

void bootstrap().catch((error: unknown) => {
	console.error(error);
	process.exitCode = 1;
});
