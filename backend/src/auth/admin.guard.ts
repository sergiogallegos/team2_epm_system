import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthenticatedRequest } from './auth.decorators';

/** Contract 11, amended by decision 43. Runs after authentication, using only verified claims. */
@Injectable()
export class AdminGuard implements CanActivate {
	constructor(private readonly reflector: Reflector) {}

	canActivate(context: ExecutionContext): boolean {
		const isAdminOnly = this.reflector.getAllAndOverride<boolean>('adminOnly', [
			context.getHandler(),
			context.getClass(),
		]);

		if (isAdminOnly && !context.switchToHttp().getRequest<AuthenticatedRequest>().user.isAdmin)
			throw new ForbiddenException('An administrator is required.');

		return true;
	}
}
