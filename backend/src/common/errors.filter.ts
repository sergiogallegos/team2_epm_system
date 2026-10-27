import { ArgumentsHost, Catch, ExceptionFilter, HttpException, Logger } from '@nestjs/common';
import { Response } from 'express';
import { AuthenticatedRequest } from '../auth/auth.decorators';

/** Keeps database internals and credentials out of HTTP error responses and logs. */
@Catch()
export class ErrorsFilter implements ExceptionFilter {
	private readonly logger = new Logger(ErrorsFilter.name);

	catch(exception: unknown, host: ArgumentsHost): void {
		const response = host.switchToHttp().getResponse<Response>();

		if (exception instanceof HttpException) {
			if (exception.getStatus() === 403)
				this.logger.warn(
					`Permission denied userId=${host.switchToHttp().getRequest<AuthenticatedRequest>().user?.userId ?? 'unknown'}`,
				);

			response.status(exception.getStatus()).json(exception.getResponse());

			return;
		}

		// Log only stack frames: database error messages can contain submitted values.
		this.logger.error(
			exception instanceof Error
				? exception.stack?.split('\n').slice(1).join('\n')
				: 'Unexpected error',
		);

		response.status(500).json({ statusCode: 500, message: 'An unexpected error occurred.' });
	}
}
