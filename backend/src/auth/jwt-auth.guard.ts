import {
	CanActivate,
	ExecutionContext,
	Injectable,
	Logger,
	UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthService } from './auth.service';
import { AuthenticatedRequest } from './auth.decorators';

/** Contract 10. Global guard: every route is protected unless explicitly public. */
@Injectable()
export class JwtAuthGuard implements CanActivate {
	private readonly logger = new Logger(JwtAuthGuard.name);

	constructor(
		private readonly auth: AuthService,
		private readonly reflector: Reflector,
	) {}

	async canActivate(context: ExecutionContext): Promise<boolean> {
		if (
			this.reflector.getAllAndOverride<boolean>('public', [
				context.getHandler(),
				context.getClass(),
			])
		)
			return true;

		const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
		const [scheme, token] = request.headers.authorization?.split(' ') ?? [];

		if (scheme !== 'Bearer' || !token) {
			this.logger.warn('Authentication rejected');
			throw new UnauthorizedException('Sign in to continue.');
		}

		request.user = await this.auth.validateToken(token);

		return true;
	}
}
