import { PageDto } from '../common/input.dto';
import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Query } from '@nestjs/common';
import { IsEnum } from 'class-validator';
import { Actor, Role } from '../common/types';
import { CurrentUser, Roles } from '../auth/auth.decorators';
import { UpdateProfileDto } from './user.dto';
import { UsersService } from './users.service';
import { SafeUser } from './user.entity';

export class UpdateRoleDto {
	@IsEnum(Role) role!: Role;
}

/** HTTP adapter for the designed UsersService contracts 20 and 61. */
@Controller('users')
export class UsersController {
	constructor(private readonly users: UsersService) {}

	@Get()
	@Roles(Role.ADMIN, Role.PROJECT_MANAGER)
	list(@CurrentUser() actor: Actor, @Query() page: PageDto): Promise<SafeUser[]> {
		return this.users.list(actor, page);
	}

	@Patch('me')
	updateProfile(@CurrentUser() actor: Actor, @Body() dto: UpdateProfileDto): Promise<SafeUser> {
		return this.users.updateProfile(actor, dto);
	}

	@Patch(':id/role')
	@Roles(Role.ADMIN)
	updateRole(
		@Param('id', ParseUUIDPipe) id: string,
		@Body() dto: UpdateRoleDto,
		@CurrentUser() actor: Actor,
	): Promise<SafeUser> {
		return this.users.updateRole(id, dto.role, actor);
	}
}
