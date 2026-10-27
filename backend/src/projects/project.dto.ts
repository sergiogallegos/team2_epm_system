import {
	IsIn,
	IsISO8601,
	IsString,
	IsUUID,
	MaxLength,
	MinLength,
	ValidateIf,
	Matches,
} from 'class-validator';

/** Dates are calendar dates. Optional fields may be absent, but not null. */
export class CreateProjectDto {
	@IsString() @MinLength(1) @MaxLength(120) @Matches(/\S/) name!: string;

	@ValidateIf((_object, value: unknown) => value !== undefined)
	@IsString()
	@MaxLength(2000)
	description?: string;

	@ValidateIf((_object, value: unknown) => value !== undefined)
	@IsISO8601({ strict: true })
	@Matches(/^\d{4}-\d{2}-\d{2}$/)
	dueDate?: string;
}

export class UpdateProjectDto {
	@ValidateIf((_object, value: unknown) => value !== undefined)
	@IsString()
	@MinLength(1)
	@MaxLength(120)
	@Matches(/\S/)
	name?: string;

	@ValidateIf((_object, value: unknown) => value !== undefined)
	@IsString()
	@MaxLength(2000)
	description?: string;

	@ValidateIf((_object, value: unknown) => value !== undefined)
	@IsISO8601({ strict: true })
	@Matches(/^\d{4}-\d{2}-\d{2}$/)
	dueDate?: string;

	@ValidateIf((_object, value: unknown) => value !== undefined)
	@IsIn(['ACTIVE', 'COMPLETED'])
	status?: string;
}

export class AssignMemberDto {
	@IsUUID() userId!: string;
}
