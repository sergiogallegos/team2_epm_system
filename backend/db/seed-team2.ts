import 'reflect-metadata';
import { ConfigModule, ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { DataSource } from 'typeorm';
import { ProjectRole, TaskPriority, TaskStatus } from '../src/common/types';
import { Project, ProjectMember } from '../src/projects/project.entity';
import { getDefaultStatuses, TaskStatusDefinition } from '../src/projects/task-status.entity';
import { Task } from '../src/tasks/task.entity';
import { User } from '../src/users/user.entity';
import { databaseOptions } from './database.config';

const PROJECT_ID = 'e2a20000-0000-4000-8000-000000000001';
const PEOPLE = [
	['sergio', 'Sergio', 'Gallegos', ProjectRole.OWNER],
	['karla', 'Karla', 'Monroy', ProjectRole.MANAGER],
	['jesus', 'Jesus', 'Benitez', ProjectRole.MEMBER],
	['tahmina', 'Mt Tahmina', 'Akter', ProjectRole.MEMBER],
	['juan', 'Juan', 'Reynosa', ProjectRole.MEMBER],
	['brayan', 'Brayan', 'Mendoza', ProjectRole.MEMBER],
	['miguel', 'Miguel', 'Renteria', ProjectRole.MEMBER],
] as const;
type Person = (typeof PEOPLE)[number][0];

// Assignments and progress are illustrative, not a record of individual contributions.
const TASKS: [string, Person | null, string, number, number, number][] = [
	['Set up repository and local development environment', 'sergio', 'Done', 100, -14, -12],
	['Review requirements and acceptance criteria', 'karla', 'Done', 100, -14, -10],
	['Implement authentication and account profiles', 'jesus', 'Done', 100, -12, -8],
	['Implement project membership and permissions', 'miguel', 'Done', 100, -11, -7],
	['Build task List and Board views', 'brayan', 'Done', 100, -10, -4],
	['Review the conceptual architecture diagram', 'juan', 'In Review', 75, -5, 1],
	['Update Section 5 of the Word test plan', 'tahmina', 'In Progress', 50, -5, 2],
	['Record unit test execution results and screenshots', 'jesus', 'In Progress', 50, -4, 2],
	['Run SYS01 two-account browser workflow', 'miguel', 'In Progress', 25, -3, -1],
	['Verify SYS02 membership and assignee selection', 'brayan', 'To Do', 0, -2, 1],
	['Verify SYS03 setup on macOS and Windows', 'juan', 'To Do', 0, 0, 3],
	['Review dashboard metrics and overdue tasks', 'sergio', 'In Review', 75, -3, 1],
	['Update implementation report and traceability', 'karla', 'In Progress', 50, -2, 4],
	['Prepare the TA demo walkthrough', 'tahmina', 'To Do', 0, 1, 5],
	['Rehearse the final team presentation', null, 'To Do', 0, 3, 6],
];

function relativeDate(offset: number): string {
	const date = new Date();
	date.setDate(date.getDate() + offset);
	return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
		.map((value) => String(value).padStart(2, '0'))
		.join('-');
}

/** A separate, atomic demo fixture. Repeated runs preserve all subsequent demo edits. */
async function seedTeam2(): Promise<void> {
	await ConfigModule.forRoot();
	const config = new ConfigService();
	if (config.get<string>('NODE_ENV') === 'production')
		throw new Error('The Team 2 demo seed is only for local demonstrations.');
	const password = config.get<string>('SEED_TEAM2_PASSWORD', 'Team2Demo!');
	if (Buffer.byteLength(password) < 8 || Buffer.byteLength(password) > 72)
		throw new Error('SEED_TEAM2_PASSWORD must contain 8–72 UTF-8 bytes.');
	const database = await new DataSource(databaseOptions(config)).initialize();
	try {
		await database.transaction(async (manager) => {
			if (await manager.existsBy(Project, { id: PROJECT_ID })) {
				console.log('Team 2 demo already exists; accounts, tasks, and edits were preserved.');
				return;
			}
			const passwordHash = await bcrypt.hash(password, 12);
			const users = new Map<Person, string>();
			for (const [handle, firstName, lastName] of PEOPLE) {
				const email = `${handle}@team2epms.example`;
				if (await manager.existsBy(User, { email }))
					throw new Error(`Demo account ${email} already exists; no data was changed.`);
				const user = await manager.save(
					User,
					manager.create(User, {
						email,
						firstName,
						lastName,
						passwordHash,
						isAdmin: false,
					}),
				);
				users.set(handle, user.id);
			}
			await manager.save(
				Project,
				manager.create(Project, {
					id: PROJECT_ID,
					name: 'Team 2 — EPMS Development',
					description:
						'TA demonstration: EPMS managing its own development. Team names are real; assignments, dates, and progress are illustrative demo data.',
					dueDate: relativeDate(7),
					nextTaskNumber: TASKS.length + 1,
				}),
			);
			for (const [handle, , , role] of PEOPLE)
				await manager.insert(ProjectMember, {
					projectId: PROJECT_ID,
					userId: users.get(handle)!,
					role,
				});
			const statuses = await manager.save(
				TaskStatusDefinition,
				[
					...getDefaultStatuses(PROJECT_ID),
					{
						projectId: PROJECT_ID,
						name: 'In Review',
						category: TaskStatus.IN_PROGRESS,
						color: '#6941C6',
						position: 4,
					},
				].map((status) => manager.create(TaskStatusDefinition, status)),
			);
			for (const [index, [title, assignee, statusName, progress, start, due]] of TASKS.entries()) {
				const status = statuses.find((item) => item.name === statusName)!;
				await manager.insert(Task, {
					projectId: PROJECT_ID,
					taskNumber: index + 1,
					title,
					description:
						'Illustrative Team 2 demo task. Show the work and its outcome during the TA walkthrough; this is not a record of actual team contributions.',
					assigneeId: assignee ? users.get(assignee)! : null,
					statusId: status.id,
					status: status.category,
					progress,
					startDate: relativeDate(start),
					dueDate: relativeDate(due),
					priority: due < 0 && progress < 100 ? TaskPriority.HIGH : TaskPriority.MEDIUM,
					estimatedHours: 4,
				});
			}
			console.log(
				`Team 2 demo created: ${PEOPLE.length} members, ${TASKS.length} tasks. Sign in as sergio@team2epms.example.`,
			);
		});
	} finally {
		await database.destroy();
	}
}

void seedTeam2().catch((error: unknown) => {
	console.error(error);
	process.exitCode = 1;
});
