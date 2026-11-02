import { Transform } from 'class-transformer';
import {
	IsEmail,
	IsEnum,
	IsIn,
	IsISO8601,
	IsString,
	IsUUID,
	MaxLength,
	MinLength,
	ValidateIf,
	Matches,
} from 'class-validator';
import { ProjectRole, ProjectStatus } from '../common/types';

/** Ownership changes only through transfer, so these are the roles a request can assign. */
const ASSIGNABLE_ROLES = [ProjectRole.MANAGER, ProjectRole.MEMBER];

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
	@IsEnum(ProjectStatus)
	status?: ProjectStatus;
}

/** Identifies the new member by ID (directory picker) or email (decision 29), never both. */
export class AssignMemberDto {
	@ValidateIf((object: AssignMemberDto) => object.email === undefined)
	@IsUUID()
	userId?: string;

	@ValidateIf((object: AssignMemberDto) => object.userId === undefined)
	@Transform(({ value }: { value: unknown }) =>
		typeof value === 'string' ? value.trim().toLowerCase() : value,
	)
	@IsEmail()
	@MaxLength(254)
	email?: string;

	@ValidateIf((_object, value: unknown) => value !== undefined)
	@IsIn(ASSIGNABLE_ROLES)
	role?: ProjectRole;
}

export class UpdateMemberRoleDto {
	@IsIn(ASSIGNABLE_ROLES) role!: ProjectRole;
}

/** Contract 50. Percentages are whole numbers; dates are calendar dates or null when unknown. */
export interface ProjectMetricsDto {
	pp: number;
	planned: number;
	dg: number;
	spi: number;
	proy: string | null;
	health: number;
	startDate: string | null;
	endDate: string | null;
}
