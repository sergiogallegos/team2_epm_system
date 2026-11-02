/** Fixed roles and statuses from the Part 1 design. */
export enum Role {
	ADMIN = 'ADMIN',
	PROJECT_MANAGER = 'PROJECT_MANAGER',
	TEAM_MEMBER = 'TEAM_MEMBER',
}

export enum TaskStatus {
	TODO = 'TODO',
	IN_PROGRESS = 'IN_PROGRESS',
	DONE = 'DONE',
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
