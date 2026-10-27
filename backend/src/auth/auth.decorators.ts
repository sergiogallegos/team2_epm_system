import { createParamDecorator, ExecutionContext, SetMetadata } from '@nestjs/common';
import { Request } from 'express';
import { Actor, Role } from '../common/types';

export const Public = (): ReturnType<typeof SetMetadata> => SetMetadata('public', true);

export const Roles = (...roles: Role[]): ReturnType<typeof SetMetadata> =>
	SetMetadata('roles', roles);

export interface AuthenticatedRequest extends Request {
	user: Actor;
}

/** Controllers receive identity from the guard, never from a submitted body. */
export const CurrentUser = createParamDecorator(
	(_data: unknown, context: ExecutionContext): Actor =>
		context.switchToHttp().getRequest<AuthenticatedRequest>().user,
);
