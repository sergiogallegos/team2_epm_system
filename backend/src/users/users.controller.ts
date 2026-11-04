import { PageDto } from '../common/input.dto';
import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Query } from '@nestjs/common';
import { IsBoolean } from 'class-validator';
import { Actor } from '../common/types';
import { AdminOnly, CurrentUser } from '../auth/auth.decorators';
import { UpdateProfileDto } from './user.dto';
import { UsersService } from './users.service';
import { SafeUser } from './user.entity';

export class UpdateAdminDto {
	@IsBoolean() isAdmin!: boolean;
}

/** HTTP adapter for the designed UsersService contracts 20 and 61. */
@Controller('users')
export class UsersController {
	constructor(private readonly users: UsersService) {}

	@Get()
	@AdminOnly()
	list(@CurrentUser() actor: Actor, @Query() page: PageDto): Promise<SafeUser[]> {
		return this.users.list(actor, page);
	}

	@Patch('me')
	updateProfile(@CurrentUser() actor: Actor, @Body() dto: UpdateProfileDto): Promise<SafeUser> {
		return this.users.updateProfile(actor, dto);
	}

	@Patch(':id/admin')
	@AdminOnly()
	updateAdmin(
		@Param('id', ParseUUIDPipe) id: string,
		@Body() dto: UpdateAdminDto,
		@CurrentUser() actor: Actor,
	): Promise<SafeUser> {
		return this.users.updateAdmin(id, dto.isAdmin, actor);
	}
}
