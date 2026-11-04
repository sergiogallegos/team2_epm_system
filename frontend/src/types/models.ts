export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'DONE' | 'CANCELLED';

/** Decision 45: the canvas colors a user picks in Settings > Preferences. */
export type Theme = 'WHITE' | 'BONE' | 'DARK' | 'DEEP_FOCUS' | 'SAGE';

export interface Actor {
	userId: string;
	email: string;
	firstName: string;
	lastName: string;
	/** Decision 44: built by the server from the first and last name, for display only. */
	fullName: string;
	isAdmin: boolean;
	/** From your own profile; absent only in test fixtures, which then use White. */
	theme?: Theme;
}

export interface Project {
	id: string;
	name: string;
	description: string;
	dueDate: string | null;
	status: string;
	progressColor?: string | null;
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

export type InvitationStatus = 'PENDING' | 'CANCELLED';

export interface Invitation {
	id: string;
	email: string;
	role: ProjectRole;
	status: InvitationStatus;
	lastLinkAt: string;
	expiresAt: string;
}

/** The token exists only in the response that created the link. */
export interface IssuedInvitation extends Invitation {
	token: string;
}

export interface InvitationPreview {
	email: string;
	role: ProjectRole;
	projectName: string;
	inviterName: string;
	expiresAt: string;
}

export interface AcceptedInvitation {
	projectId: string;
	projectName: string;
	role: ProjectRole;
}

export const PROGRESS_COLORS = ['#0070C9', '#00733A', '#6941C6', '#C4320A', '#333333'];

export interface Account {
	userId: string;
	email: string;
	firstName: string;
	lastName: string;
	fullName: string;
	isAdmin: boolean;
	showEmail: boolean;
	theme: Theme;
	createdAt: string;
}

export interface ProjectMetrics {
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

export interface WorkloadEntry {
	userId: string | null;
	fullName: string | null;
	openTasks: number;
	hoursLeft: number;
}

export interface NeedsAttentionItem {
	id: string;
	taskNumber: number;
	title: string;
	assigneeName: string | null;
	progress: number;
	dueDate: string | null;
	reason: 'OVERDUE' | 'DUE_SOON' | 'UNASSIGNED';
	daysUntilDue: number | null;
}

/** One response serves the bottom bar, which reads ProjectMetrics, and the Dashboard. */
export interface DashboardMetrics extends ProjectMetrics {
	hasEnoughData: boolean;
	healthLabel: HealthLabel;
	overdue: number;
	dueIn7Days: number;
	unassigned: number;
	statusCounts: { todo: number; inProgress: number; done: number };
	priorityCounts: { high: number; medium: number; low: number };
	workload: WorkloadEntry[];
	needsAttention: NeedsAttentionItem[];
	updatedAt: string;
}

export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH';

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
	HIGH: 'High',
	MEDIUM: 'Medium',
	LOW: 'Low',
};

export interface Task {
	id: string;
	projectId: string;
	taskNumber: number;
	title: string;
	description: string;
	assigneeId: string | null;
	priority: TaskPriority;
	startDate: string | null;
	dueDate: string | null;
	progress: number;
	estimatedHours: number | null;
	status: TaskStatus;
	statusId: string;
	prevStatusId: string | null;
}

export interface TaskStatusDefinition {
	id: string;
	projectId: string;
	name: string;
	category: TaskStatus;
	color: string;
	isActive: boolean;
	isDefault: boolean;
	position: number;
	taskCount: number;
}

export type TaskChanges = Partial<Omit<Task, 'id' | 'projectId' | 'taskNumber' | 'prevStatusId'>>;

export interface OpenTaskCount {
	assigneeId: string | null;
	count: number;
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
	CANCELLED: 'Cancelled',
};

export interface UserOption {
	id: string;
	/** Null when a teammate hid it and the viewer may not see it anyway. */
	email: string | null;
	fullName: string;
	isAdmin: boolean;
}

export interface ProjectMember extends UserOption {
	projectRole: ProjectRole;
}
