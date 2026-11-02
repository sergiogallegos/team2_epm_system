import { Body, Controller, Get, HttpCode, Post } from '@nestjs/common';
import { Actor, Profile } from '../common/types';
import { SafeUser } from '../users/user.entity';
import { AuthService } from './auth.service';
import { ChangePasswordDto, LoginDto, RegisterDto } from './auth.dto';
import { CurrentUser, Public } from './auth.decorators';

/** CRC AuthController; contracts 4–6 and 60. HTTP handling only. */
@Controller('auth')
export class AuthController {
	constructor(private readonly auth: AuthService) {}

	@Public() @Post('register') register(@Body() dto: RegisterDto): Promise<SafeUser> {
		return this.auth.register(dto);
	}

	@Public() @Post('login') @HttpCode(200) login(
		@Body() dto: LoginDto,
	): Promise<{ accessToken: string }> {
		return this.auth.login(dto);
	}

	@Post('change-password') @HttpCode(204) changePassword(
		@CurrentUser() actor: Actor,
		@Body() dto: ChangePasswordDto,
	): Promise<void> {
		return this.auth.changePassword(actor, dto);
	}

	@Get('me') getProfile(@CurrentUser() actor: Actor): Promise<Profile> {
		return this.auth.getProfile(actor);
	}
}
