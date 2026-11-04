import { Transform } from 'class-transformer';
import {
	IsBoolean,
	IsEnum,
	IsString,
	Matches,
	MaxLength,
	MinLength,
	ValidateIf,
} from 'class-validator';
import { Theme } from '../common/types';

const isPresent = (_object: unknown, value: unknown): boolean => value !== undefined;

const trim = ({ value }: { value: unknown }): unknown =>
	typeof value === 'string' ? value.trim() : value;

/** Contract 61. Email stays fixed: it is unverified, and invitations are matched against it. */
export class UpdateProfileDto {
	/** Decision 44: both parts are required, so neither can be cleared. */
	@ValidateIf(isPresent)
	@Transform(trim)
	@IsString()
	@MinLength(1)
	@MaxLength(60)
	@Matches(/\S/)
	firstName?: string;

	@ValidateIf(isPresent)
	@Transform(trim)
	@IsString()
	@MinLength(1)
	@MaxLength(60)
	@Matches(/\S/)
	lastName?: string;

	@ValidateIf(isPresent) @IsBoolean() showEmail?: boolean;

	/** Decision 45. */
	@ValidateIf(isPresent) @IsEnum(Theme) theme?: Theme;
}
