import { Transform } from 'class-transformer';
import { IsBoolean, IsString, Matches, MaxLength, MinLength, ValidateIf } from 'class-validator';

const isPresent = (_object: unknown, value: unknown): boolean => value !== undefined;

/** Contract 61. Email stays fixed: it is unverified, and invitations are matched against it. */
export class UpdateProfileDto {
	@ValidateIf(isPresent)
	@Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
	@IsString()
	@MinLength(1)
	@MaxLength(120)
	@Matches(/\S/)
	fullName?: string;

	@ValidateIf(isPresent) @IsBoolean() showEmail?: boolean;
}
