import { Transform } from 'class-transformer';
import { IsEmail, IsIn, MaxLength } from 'class-validator';
import { ProjectRole } from '../common/types';

/** Ownership changes only through transfer, so no one can be invited as an Owner. */
export class CreateInvitationDto {
	@Transform(({ value }: { value: unknown }) =>
		typeof value === 'string' ? value.trim().toLowerCase() : value,
	)
	@IsEmail({}, { message: 'Enter a valid email address, like name@example.com.' })
	@MaxLength(254)
	email!: string;

	@IsIn([ProjectRole.MANAGER, ProjectRole.MEMBER]) role!: ProjectRole;
}
