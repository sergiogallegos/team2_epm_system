import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Role } from '../common/types';
import { AuthenticatedRequest } from './auth.decorators';

/** Contract 11. Runs after authentication, using only verified role claims. */
@Injectable()
export class RolesGuard implements CanActivate {
	constructor(private readonly reflector: Reflector) {}

	canActivate(context: ExecutionContext): boolean {
		const roles = this.reflector.getAllAndOverride<Role[]>('roles', [
			context.getHandler(),
			context.getClass(),
		]);

		if (!roles) return true;

		if (!roles.includes(context.switchToHttp().getRequest<AuthenticatedRequest>().user.role))
			throw new ForbiddenException('Your role cannot perform this action.');

		return true;
	}
}
