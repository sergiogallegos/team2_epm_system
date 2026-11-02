export type Role = 'ADMIN' | 'PROJECT_MANAGER' | 'TEAM_MEMBER';

export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'DONE';

export interface Actor {
	userId: string;
	email: string;
	fullName: string;
	role: Role;
}

export const ROLE_LABELS: Record<Role, string> = {
	ADMIN: 'Admin',
	PROJECT_MANAGER: 'Project Manager',
	TEAM_MEMBER: 'Team Member',
};

export interface Project {
	id: string;
	name: string;
	description: string;
	dueDate: string | null;
	status: string;
}

export type ProjectRole = 'OWNER' | 'MANAGER' | 'MEMBER';

export const PROJECT_ROLE_LABELS: Record<ProjectRole, string> = {
	OWNER: 'Owner',
	MANAGER: 'Manager',
	MEMBER: 'Member',
};

export interface ProjectSummary extends Project {
	memberCount: number;
	myRole: ProjectRole | null;
}

export interface Task {
	id: string;
	projectId: string;
	title: string;
	description: string;
	assigneeId: string | null;
	dueDate: string | null;
	status: TaskStatus;
}

export interface Summary {
	todo: number;
	inProgress: number;
	done: number;
}

export const STATUS_LABELS: Record<TaskStatus, string> = {
	TODO: 'To Do',
	IN_PROGRESS: 'In Progress',
	DONE: 'Done',
};

export interface UserOption {
	id: string;
	email: string;
	fullName: string;
	role: Role;
}

export interface ProjectMember extends UserOption {
	projectRole: ProjectRole;
}
