import {
	IsEnum,
	IsISO8601,
	IsString,
	IsUUID,
	Matches,
	MaxLength,
	MinLength,
	ValidateIf,
} from 'class-validator';
import { TaskStatus } from '../common/types';

export class CreateTaskDto {
	@IsString() @MinLength(1) @MaxLength(120) @Matches(/\S/) title!: string;

	@ValidateIf((_object, value: unknown) => value !== undefined)
	@IsString()
	@MaxLength(2000)
	description?: string;

	@ValidateIf((_object, value: unknown) => value !== undefined) @IsUUID() assigneeId?: string;

	@ValidateIf((_object, value: unknown) => value !== undefined)
	@IsISO8601({ strict: true })
	@Matches(/^\d{4}-\d{2}-\d{2}$/)
	dueDate?: string;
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
