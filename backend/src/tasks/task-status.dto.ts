import { Transform } from 'class-transformer';
import { IsBoolean, IsEnum, IsIn, IsString, Matches, MaxLength, ValidateIf } from 'class-validator';
import { TaskStatus } from '../common/types';

const HEX_COLOR = /^#[0-9A-Fa-f]{6}$/;
const NAME_MAX_LENGTH = 40;
const trimText = ({ value }: { value: unknown }): unknown =>
	typeof value === 'string' ? value.trim() : value;
const isPresent = (_object: unknown, value: unknown): boolean => value !== undefined;

export class CreateTaskStatusDto {
	@Transform(trimText) @IsString() @Matches(/\S/) @MaxLength(NAME_MAX_LENGTH) name!: string;

	@IsEnum(TaskStatus) category!: TaskStatus;

	@Matches(HEX_COLOR) color!: string;
}

export class UpdateTaskStatusDefinitionDto {
	@ValidateIf(isPresent)
	@Transform(trimText)
	@IsString()
	@Matches(/\S/)
	@MaxLength(NAME_MAX_LENGTH)
	name?: string;

	@ValidateIf(isPresent) @IsEnum(TaskStatus) category?: TaskStatus;

	@ValidateIf(isPresent) @Matches(HEX_COLOR) color?: string;

	@ValidateIf(isPresent) @IsBoolean() isActive?: boolean;

	/** Only true is accepted: a project always has a default, so it moves rather than clears. */
	@ValidateIf(isPresent) @IsIn([true]) isDefault?: boolean;
}

export class MoveTaskStatusDto {
	@IsIn(['up', 'down']) direction!: 'up' | 'down';
}
