import { Transform } from 'class-transformer';
import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';

const trim = ({ value }: { value: unknown }): unknown =>
	typeof value === 'string' ? value.trim() : value;

/** Public registration never accepts admin access. */
export class RegisterDto {
	@Transform(({ value }: { value: unknown }) =>
		typeof value === 'string' ? value.trim().toLowerCase() : value,
	)
	@IsEmail()
	@MaxLength(254)
	email!: string;

	/** Decision 44. */
	@Transform(trim) @IsString() @MinLength(1) @MaxLength(60) firstName!: string;

	@Transform(trim) @IsString() @MinLength(1) @MaxLength(60) lastName!: string;

	@IsString() @MinLength(8) @MaxLength(72) password!: string;
}

/** Login uses the same email normalization without imposing new password rules. */
export class LoginDto {
	@Transform(({ value }: { value: unknown }) =>
		typeof value === 'string' ? value.trim().toLowerCase() : value,
	)
	@IsEmail()
	@MaxLength(254)
	email!: string;

	@IsString() @MinLength(1) @MaxLength(72) password!: string;
}

export class ChangePasswordDto {
	@IsString() @MinLength(1) @MaxLength(72) currentPassword!: string;

	@IsString() @MinLength(8) @MaxLength(72) newPassword!: string;
}
