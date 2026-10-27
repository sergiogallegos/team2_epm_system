import { Transform } from 'class-transformer';
import { IsInt, IsOptional, Max, Min } from 'class-validator';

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
