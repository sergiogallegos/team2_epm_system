import { Transform } from 'class-transformer';
import {
	IsArray,
	IsBoolean,
	IsEnum,
	IsIn,
	IsInt,
	IsISO8601,
	IsNumber,
	IsOptional,
	IsString,
	IsUUID,
	Matches,
	Max,
	MaxLength,
	Min,
	MinLength,
	ValidateIf,
} from 'class-validator';
import { PageDto } from '../common/input.dto';
import { TaskPriority, TaskStatus } from '../common/types';

export const UNASSIGNED_FILTER = 'unassigned';
export const TASK_SORT_FIELDS = [
	'number',
	'title',
	'assignee',
	'status',
	'startDate',
	'dueDate',
	'duration',
	'progress',
] as const;
export type TaskSortField = (typeof TASK_SORT_FIELDS)[number];

const isPresent = (_object: unknown, value: unknown): boolean => value !== undefined;
const isSet = (_object: unknown, value: unknown): boolean => value !== undefined && value !== null;

export class CreateTaskDto {
	@IsString() @MinLength(1) @MaxLength(120) @Matches(/\S/) title!: string;

	@ValidateIf(isPresent)
	@IsString()
	@MaxLength(2000)
	description?: string;

	@ValidateIf(isPresent) @IsUUID() assigneeId?: string;

	@ValidateIf(isPresent)
	@IsISO8601({ strict: true })
	@Matches(/^\d{4}-\d{2}-\d{2}$/)
	dueDate?: string;

	/** A Board column creates tasks in its own status; otherwise the default applies. */
	@ValidateIf(isPresent) @IsUUID() statusId?: string;
}

/** Contract 41. Absent fields stay unchanged; null clears the fields that may be empty. */
export class UpdateTaskDto {
	@ValidateIf(isPresent) @IsString() @MinLength(1) @MaxLength(120) @Matches(/\S/) title?: string;

	@ValidateIf(isPresent) @IsString() @MaxLength(2000) description?: string;

	@ValidateIf(isSet) @IsUUID() assigneeId?: string | null;

	@ValidateIf(isPresent) @IsEnum(TaskPriority) priority?: TaskPriority;

	@ValidateIf(isSet)
	@IsISO8601({ strict: true })
	@Matches(/^\d{4}-\d{2}-\d{2}$/)
	startDate?: string | null;

	@ValidateIf(isSet)
	@IsISO8601({ strict: true })
	@Matches(/^\d{4}-\d{2}-\d{2}$/)
	dueDate?: string | null;

	@ValidateIf(isPresent) @IsInt() @Min(0) @Max(100) progress?: number;

	@ValidateIf(isSet)
	@IsNumber({ maxDecimalPlaces: 2 })
	@Min(0)
	@Max(9999.99)
	estimatedHours?: number | null;

	@ValidateIf(isPresent) @IsEnum(TaskStatus) status?: TaskStatus;

	@ValidateIf(isPresent) @IsUUID() statusId?: string;
}

/** Contract 43. Sort fields come from a fixed list, never directly from the request. */
export class TaskListQueryDto extends PageDto {
	@IsOptional() @IsString() @MaxLength(120) search?: string;

	@IsOptional() @IsIn(TASK_SORT_FIELDS) sort?: TaskSortField;

	@IsOptional() @IsIn(['asc', 'desc']) direction?: 'asc' | 'desc';

	@IsOptional()
	@Transform(({ value }: { value: unknown }) =>
		typeof value === 'string' ? value.split(',') : value,
	)
	@IsArray()
	@Matches(new RegExp(`^(${UNASSIGNED_FILTER}|[0-9a-f-]{36})$`, 'i'), { each: true })
	assignees?: string[];

	/** Cancelled tasks are hidden unless a request asks for them. */
	@IsOptional()
	@Transform(({ value }: { value: unknown }) =>
		value === 'true' ? true : value === 'false' ? false : value,
	)
	@IsBoolean()
	includeCancelled?: boolean;
}

/** Contract 65. Counts follow the List: cancelled tasks only when it shows them. */
export class TaskCountQueryDto {
	@IsOptional()
	@Transform(({ value }: { value: unknown }) =>
		value === 'true' ? true : value === 'false' ? false : value,
	)
	@IsBoolean()
	includeCancelled?: boolean;
}

export class AssignTaskDto {
	@IsUUID() userId!: string;
}

export class SetDueDateDto {
	@IsISO8601({ strict: true }) @Matches(/^\d{4}-\d{2}-\d{2}$/) dueDate!: string;
}

export class UpdateTaskStatusDto {
	@IsEnum(TaskStatus) status!: TaskStatus;
}
