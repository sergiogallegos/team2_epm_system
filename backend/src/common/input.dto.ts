import { Transform } from 'class-transformer';
import { IsInt, IsOptional, Max, Min } from 'class-validator';

/** Validated DTOs carry undefined for absent fields, which must not overwrite stored values. */
export function definedFields<T extends object>(dto: T): Partial<T> {
	return Object.fromEntries(
		Object.entries(dto).filter(([, value]) => value !== undefined),
	) as Partial<T>;
}

/** Bounded pages keep list queries predictable as the dataset grows. */
export class PageDto {
	@Transform(({ value }: { value: unknown }) => Number(value))
	@IsInt()
	@Min(0)
	@IsOptional()
	offset = 0;

	@Transform(({ value }: { value: unknown }) => Number(value))
	@IsInt()
	@Min(1)
	@Max(100)
	@IsOptional()
	limit = 50;
}
