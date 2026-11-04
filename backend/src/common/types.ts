/**
 * Permissions inside one project, read per request; see decisions 13 and 43 in the contracts. Outside
 * a project the only distinction is whether a user is an administrator.
 */
export enum ProjectRole {
	OWNER = 'OWNER',
	MANAGER = 'MANAGER',
	MEMBER = 'MEMBER',
}

/** Decision 45: the canvas colors a user picks in Settings > Preferences. */
export enum Theme {
	WHITE = 'WHITE',
	BONE = 'BONE',
	DARK = 'DARK',
	DEEP_FOCUS = 'DEEP_FOCUS',
	SAGE = 'SAGE',
}

export enum ProjectStatus {
	ACTIVE = 'ACTIVE',
	COMPLETED = 'COMPLETED',
}

/** The Preferences choices for one project-wide progress bar color; null keeps status colors. */
export const PROGRESS_COLORS = ['#0070C9', '#00733A', '#6941C6', '#C4320A', '#333333'];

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
	isAdmin: boolean;
}

export interface Profile extends Actor {
	firstName: string;
	lastName: string;
	fullName: string;
	showEmail: boolean;
	theme: Theme;
	createdAt: Date;
}

export interface Summary {
	todo: number;
	inProgress: number;
	done: number;
}
