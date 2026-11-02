/** Fixed roles and statuses from the Part 1 design. */
export enum Role {
	ADMIN = 'ADMIN',
	PROJECT_MANAGER = 'PROJECT_MANAGER',
	TEAM_MEMBER = 'TEAM_MEMBER',
}

/** Permissions inside one project, read per request; see decision 13 in the contracts. */
export enum ProjectRole {
	OWNER = 'OWNER',
	MANAGER = 'MANAGER',
	MEMBER = 'MEMBER',
}

export enum ProjectStatus {
	ACTIVE = 'ACTIVE',
	COMPLETED = 'COMPLETED',
}

export enum TaskStatus {
	TODO = 'TODO',
	IN_PROGRESS = 'IN_PROGRESS',
	DONE = 'DONE',
	CANCELLED = 'CANCELLED',
}

export enum TaskPriority {
	LOW = 'LOW',
	MEDIUM = 'MEDIUM',
	HIGH = 'HIGH',
}

export interface Actor {
	userId: string;
	email: string;
	role: Role;
}

export interface Profile extends Actor {
	fullName: string;
}

export interface Summary {
	todo: number;
	inProgress: number;
	done: number;
}
