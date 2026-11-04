import { ProjectRole, TaskPriority } from '../src/common/types';

/**
 * A fictional civil engineering firm for client presentations. Every email uses the reserved
 * `.example` domain, so no message or invitation can reach a real person. Days are relative to the
 * day the seed runs, so the Dashboard always reads as a project in flight.
 */
export const DEMO_DOMAIN = 'northbridge.example';

export const PEOPLE = {
	elena: { firstName: 'Elena', lastName: 'Vargas', isAdmin: false },
	david: { firstName: 'David', lastName: 'Okafor', isAdmin: false },
	priya: { firstName: 'Priya', lastName: 'Raman', isAdmin: false },
	tomas: { firstName: 'Tomás', lastName: 'Silva', isAdmin: false },
	hannah: { firstName: 'Hannah', lastName: 'Becker', isAdmin: false },
	kenji: { firstName: 'Kenji', lastName: 'Watanabe', isAdmin: false },
	grace: { firstName: 'Grace', lastName: 'Lin', isAdmin: true },
};

export type Person = keyof typeof PEOPLE;

export function emailOf(person: Person): string {
	return `${person}.${PEOPLE[person].lastName.toLowerCase()}@${DEMO_DOMAIN}`;
}

export interface DemoStatus {
	name: string;
	category: 'TODO' | 'IN_PROGRESS' | 'DONE';
	color: string;
}

export interface DemoTask {
	title: string;
	description?: string;
	assignee: Person | null;
	start: number;
	due: number;
	/** A status name in the project: a default one or one of its custom statuses. */
	status: string;
	progress?: number;
	priority: TaskPriority;
	hours: number;
}

export interface DemoProject {
	name: string;
	description: string;
	due: number;
	owner: Person;
	members: [Person, ProjectRole.MANAGER | ProjectRole.MEMBER][];
	statuses?: DemoStatus[];
	tasks: DemoTask[];
	invitations?: { email: string; role: ProjectRole.MANAGER | ProjectRole.MEMBER }[];
	isCompleted?: boolean;
}

const { HIGH, MEDIUM, LOW } = TaskPriority;

/** The main project: mid-design, two tasks overdue, so the Dashboard reads At risk. */
const BRIDGE: DemoProject = {
	name: 'Riverside Pedestrian Bridge Retrofit',
	description:
		'Seismic retrofit and deck replacement of the 1978 Riverside footbridge for the City of Millbrook. The crossing stays open through phased closures.',
	due: 45,
	owner: 'elena',
	members: [
		['david', ProjectRole.MANAGER],
		['priya', ProjectRole.MEMBER],
		['tomas', ProjectRole.MEMBER],
		['hannah', ProjectRole.MEMBER],
		['kenji', ProjectRole.MEMBER],
	],
	statuses: [
		{ name: 'In Review', category: 'IN_PROGRESS', color: '#6941C6' },
		{ name: 'Awaiting Permit', category: 'IN_PROGRESS', color: '#B54708' },
	],
	invitations: [{ email: `lucia.moreno@${DEMO_DOMAIN}`, role: ProjectRole.MEMBER }],
	tasks: [
		{
			title: 'Kickoff meeting with the City of Millbrook',
			assignee: 'david',
			start: -40,
			due: -39,
			status: 'Done',
			priority: HIGH,
			hours: 3,
		},
		{
			title: 'Review as-built drawings',
			assignee: 'tomas',
			start: -39,
			due: -35,
			status: 'Done',
			priority: MEDIUM,
			hours: 12,
		},
		{
			title: 'Topographic site survey',
			assignee: 'tomas',
			start: -38,
			due: -32,
			status: 'Done',
			priority: HIGH,
			hours: 24,
		},
		{
			title: 'Geotechnical borings and soil report',
			description:
				'Four borings at the abutments and pier. Report includes liquefaction screening.',
			assignee: 'hannah',
			start: -36,
			due: -25,
			status: 'Done',
			priority: HIGH,
			hours: 40,
		},
		{
			title: 'Condition assessment of the existing deck',
			assignee: 'priya',
			start: -34,
			due: -28,
			status: 'Done',
			priority: HIGH,
			hours: 20,
		},
		{
			title: 'Define seismic design criteria',
			assignee: 'priya',
			start: -27,
			due: -22,
			status: 'Done',
			priority: HIGH,
			hours: 16,
		},
		{
			title: 'Structural analysis model',
			description: 'Response spectrum analysis of the retrofitted superstructure and pier.',
			assignee: 'priya',
			start: -21,
			due: 2,
			status: 'In Review',
			progress: 90,
			priority: HIGH,
			hours: 48,
		},
		{
			title: '30% design drawings',
			assignee: 'tomas',
			start: -18,
			due: 1,
			status: 'In Review',
			progress: 85,
			priority: MEDIUM,
			hours: 36,
		},
		{
			title: 'Environmental permit application',
			description: 'Submitted to the state river authority; waiting for their comments.',
			assignee: 'david',
			start: -15,
			due: -3,
			status: 'Awaiting Permit',
			progress: 80,
			priority: HIGH,
			hours: 8,
		},
		{
			title: 'Pedestrian detour plan',
			assignee: 'tomas',
			start: -10,
			due: -2,
			status: 'In Progress',
			progress: 70,
			priority: HIGH,
			hours: 10,
		},
		{
			title: 'Foundation retrofit design',
			assignee: 'hannah',
			start: -12,
			due: 3,
			status: 'In Progress',
			progress: 40,
			priority: HIGH,
			hours: 32,
		},
		{
			title: 'Lighting and handrail layout',
			assignee: 'kenji',
			start: -6,
			due: 4,
			status: 'In Progress',
			progress: 50,
			priority: LOW,
			hours: 12,
		},
		{
			title: 'Deck replacement details',
			assignee: 'priya',
			start: -8,
			due: 6,
			status: 'In Progress',
			progress: 25,
			priority: MEDIUM,
			hours: 28,
		},
		{
			title: 'Public information meeting',
			description: 'Present the closure schedule to neighbors and the school district.',
			assignee: null,
			start: 4,
			due: 6,
			status: 'To Do',
			priority: LOW,
			hours: 4,
		},
		{
			title: 'Update the cost estimate',
			assignee: 'david',
			start: 2,
			due: 8,
			status: 'To Do',
			priority: MEDIUM,
			hours: 12,
		},
		{
			title: '60% design drawings',
			assignee: 'tomas',
			start: 5,
			due: 20,
			status: 'To Do',
			priority: HIGH,
			hours: 60,
		},
		{
			title: 'Construction phasing plan',
			assignee: 'hannah',
			start: 7,
			due: 14,
			status: 'To Do',
			priority: MEDIUM,
			hours: 16,
		},
		{
			title: 'Bid documents and specifications',
			assignee: 'david',
			start: 18,
			due: 32,
			status: 'To Do',
			priority: MEDIUM,
			hours: 40,
		},
		{
			title: 'Independent design check',
			assignee: null,
			start: 21,
			due: 30,
			status: 'To Do',
			priority: MEDIUM,
			hours: 24,
		},
		{
			title: 'Steel coating test panels',
			description: 'Cancelled: the City chose hot-dip galvanizing instead of a paint system.',
			assignee: 'priya',
			start: -20,
			due: -10,
			status: 'Cancelled',
			priority: LOW,
			hours: 6,
		},
	],
};

/** Early and on schedule, to contrast with the bridge. */
const SCADA: DemoProject = {
	name: 'Water Treatment Plant SCADA Upgrade',
	description:
		'Replace end-of-life PLCs and the operator HMI at the Eastside Water Treatment Plant without interrupting supply.',
	due: 60,
	owner: 'david',
	members: [
		['elena', ProjectRole.MANAGER],
		['kenji', ProjectRole.MEMBER],
		['tomas', ProjectRole.MEMBER],
	],
	tasks: [
		{
			title: 'Inventory existing PLCs and RTUs',
			assignee: 'kenji',
			start: -12,
			due: -7,
			status: 'Done',
			priority: HIGH,
			hours: 16,
		},
		{
			title: 'Network architecture assessment',
			assignee: 'kenji',
			start: -8,
			due: -3,
			status: 'Done',
			priority: MEDIUM,
			hours: 12,
		},
		{
			title: 'Control narrative for the filtration process',
			assignee: 'kenji',
			start: -3,
			due: 7,
			status: 'In Progress',
			progress: 40,
			priority: HIGH,
			hours: 30,
		},
		{
			title: 'Control panel layout drawings',
			assignee: 'tomas',
			start: -1,
			due: 12,
			status: 'In Progress',
			progress: 25,
			priority: MEDIUM,
			hours: 24,
		},
		{
			title: 'HMI screen standards',
			assignee: 'kenji',
			start: 8,
			due: 15,
			status: 'To Do',
			priority: MEDIUM,
			hours: 14,
		},
		{
			title: 'Cybersecurity risk assessment',
			assignee: 'elena',
			start: 9,
			due: 18,
			status: 'To Do',
			priority: HIGH,
			hours: 20,
		},
		{
			title: 'Factory acceptance test plan',
			assignee: 'kenji',
			start: 20,
			due: 28,
			status: 'To Do',
			priority: MEDIUM,
			hours: 16,
		},
		{
			title: 'Cutover schedule',
			assignee: 'elena',
			start: 26,
			due: 35,
			status: 'To Do',
			priority: HIGH,
			hours: 10,
		},
		{
			title: 'Operator training plan',
			assignee: 'tomas',
			start: 32,
			due: 42,
			status: 'To Do',
			priority: LOW,
			hours: 8,
		},
	],
};

/** Finished and Completed, to show the read-only banner and reopening. */
const HVAC: DemoProject = {
	name: 'Harbor Office HVAC Replacement',
	description: 'Replaced the rooftop units and controls at the Harbor Street office. Closed out.',
	due: -30,
	owner: 'elena',
	isCompleted: true,
	members: [
		['kenji', ProjectRole.MEMBER],
		['tomas', ProjectRole.MEMBER],
	],
	tasks: [
		{
			title: 'Load calculations',
			assignee: 'kenji',
			start: -90,
			due: -84,
			status: 'Done',
			priority: HIGH,
			hours: 16,
		},
		{
			title: 'Equipment selection and submittals',
			assignee: 'kenji',
			start: -83,
			due: -72,
			status: 'Done',
			priority: MEDIUM,
			hours: 20,
		},
		{
			title: 'Roof structural check for new units',
			assignee: 'tomas',
			start: -80,
			due: -74,
			status: 'Done',
			priority: HIGH,
			hours: 10,
		},
		{
			title: 'Installation oversight',
			assignee: 'kenji',
			start: -60,
			due: -40,
			status: 'Done',
			priority: MEDIUM,
			hours: 30,
		},
		{
			title: 'Commissioning and close-out report',
			assignee: 'tomas',
			start: -39,
			due: -31,
			status: 'Done',
			priority: MEDIUM,
			hours: 12,
		},
	],
};

/** Elena is only a Member here, to show what a Member can and can't do. */
const TRANSIT: DemoProject = {
	name: 'Downtown Transit Hub Feasibility Study',
	description: 'Feasibility, ridership, and site options for a combined bus and light-rail hub.',
	due: 30,
	owner: 'hannah',
	members: [
		['priya', ProjectRole.MANAGER],
		['elena', ProjectRole.MEMBER],
		['david', ProjectRole.MEMBER],
	],
	tasks: [
		{
			title: 'Ridership data review',
			assignee: 'elena',
			start: -6,
			due: 5,
			status: 'In Progress',
			progress: 35,
			priority: HIGH,
			hours: 18,
		},
		{
			title: 'Site options screening',
			assignee: 'priya',
			start: -4,
			due: 9,
			status: 'In Progress',
			progress: 30,
			priority: HIGH,
			hours: 24,
		},
		{
			title: 'Utility conflicts map',
			assignee: 'david',
			start: 2,
			due: 12,
			status: 'To Do',
			priority: MEDIUM,
			hours: 12,
		},
		{
			title: 'Stakeholder interviews',
			assignee: 'elena',
			start: 6,
			due: 16,
			status: 'To Do',
			priority: MEDIUM,
			hours: 10,
		},
		{
			title: 'Draft feasibility report',
			assignee: 'hannah',
			start: 16,
			due: 28,
			status: 'To Do',
			priority: HIGH,
			hours: 32,
		},
	],
};

export const PROJECTS: DemoProject[] = [BRIDGE, SCADA, TRANSIT, HVAC];
