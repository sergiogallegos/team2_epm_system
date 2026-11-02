import {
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
import { PROGRESS_COLORS, ProjectRole, ProjectStatus } from '../common/types';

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

	/** Null clears the date. */
	@ValidateIf((_object, value: unknown) => value !== undefined && value !== null)
	@IsISO8601({ strict: true })
	@Matches(/^\d{4}-\d{2}-\d{2}$/)
	dueDate?: string | null;

	/** Null returns to status colors. */
	@ValidateIf((_object, value: unknown) => value !== undefined && value !== null)
	@IsIn(PROGRESS_COLORS)
	progressColor?: string | null;

	@ValidateIf((_object, value: unknown) => value !== undefined)
	@IsEnum(ProjectStatus)
	status?: ProjectStatus;
}

/** Contract 19. People join by email only through invitations, which reveal no accounts. */
export class AssignMemberDto {
	@IsUUID() userId!: string;

	@ValidateIf((_object, value: unknown) => value !== undefined)
	@IsIn(ASSIGNABLE_ROLES)
	role?: ProjectRole;
}

export class TransferOwnershipDto {
	@IsUUID() userId!: string;
}

export class UpdateMemberRoleDto {
	@IsIn(ASSIGNABLE_ROLES) role!: ProjectRole;
}

/** Contract 50. The caller's calendar date, because the server's may already be another day. */
export class ProjectMetricsQueryDto {
	@ValidateIf((_object, value: unknown) => value !== undefined)
	@IsISO8601({ strict: true })
	@Matches(/^\d{4}-\d{2}-\d{2}$/)
	today?: string;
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

export type HealthLabel = 'HEALTHY' | 'AT RISK' | 'CRITICAL';

/** One person's open work; a null user is the Unassigned row. */
export interface WorkloadEntryDto {
	userId: string | null;
	fullName: string | null;
	openTasks: number;
	hoursLeft: number;
}

/** Why an open task needs attention, most urgent first when several apply. */
export interface NeedsAttentionDto {
	id: string;
	taskNumber: number;
	title: string;
	assigneeName: string | null;
	progress: number;
	dueDate: string | null;
	reason: 'OVERDUE' | 'DUE_SOON' | 'UNASSIGNED';
	/** Calendar days from today to the due date; negative once it has passed. */
	daysUntilDue: number | null;
}

/** What only the Dashboard reads, in the same response as the bottom bar (decision 25). */
export interface DashboardMetricsDto {
	hasEnoughData: boolean;
	healthLabel: HealthLabel;
	overdue: number;
	dueIn7Days: number;
	unassigned: number;
	statusCounts: { todo: number; inProgress: number; done: number };
	priorityCounts: { high: number; medium: number; low: number };
	workload: WorkloadEntryDto[];
	needsAttention: NeedsAttentionDto[];
}

/** Contract 50: the whole response, with the time it was calculated. */
export type ProjectMetricsResponseDto = ProjectMetricsDto &
	DashboardMetricsDto & { updatedAt: string };
