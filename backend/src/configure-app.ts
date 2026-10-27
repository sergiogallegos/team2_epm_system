import { INestApplication, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import helmet from 'helmet';
import { ErrorsFilter } from './common/errors.filter';

/** Production and HTTP tests use the same validation, headers, and exception handling. */
export function configureApp(app: INestApplication): void {
	const config = app.get(ConfigService);
	const secret = config.getOrThrow<string>('JWT_SECRET');

	if (secret.length < 32 || secret.startsWith('replace-'))
		throw new Error('JWT_SECRET must contain at least 32 random characters.');

	app.use(helmet());
	app.enableCors({ origin: config.getOrThrow<string>('FRONTEND_ORIGIN') });
	app.useGlobalPipes(
		new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
	);

	app.useGlobalFilters(new ErrorsFilter());
}
