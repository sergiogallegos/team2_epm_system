import 'reflect-metadata';
import { INestApplicationContext } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import * as bcrypt from 'bcrypt';
import { DataSource, EntityManager } from 'typeorm';
import { AppModule } from '../src/app.module';
import { Actor, ProjectStatus, TaskStatus } from '../src/common/types';
import { InvitationsService } from '../src/invitations/invitations.service';
import { MetricsService } from '../src/projects/metrics.service';
import { ProjectsService } from '../src/projects/projects.service';
import { TaskStatusesService } from '../src/tasks/task-statuses.service';
import { TasksService } from '../src/tasks/tasks.service';
import { User } from '../src/users/user.entity';
import { DEMO_DOMAIN, DemoProject, DemoTask, PEOPLE, PROJECTS, Person, emailOf } from './demo-data';

type Actors = Record<Person, Actor>;

function daysFromToday(days: number): string {
	const date = new Date();
	date.setDate(date.getDate() + days);

	return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
		.map((part) => String(part).padStart(2, '0'))
		.join('-');
}

function readPassword(config: ConfigService): string {
	const password = config.getOrThrow<string>('SEED_DEMO_PASSWORD');

	if (password.length < 8 || Buffer.byteLength(password) > 72 || password.startsWith('replace-'))
		throw new Error('Set a unique demo password of 8–72 UTF-8 bytes.');

	return password;
}

/** Removes every demo account and every project a demo account owns, and nothing else. */
async function resetDemo(manager: EntityManager): Promise<void> {
	const users = `SELECT id FROM users WHERE email LIKE '%@${DEMO_DOMAIN}'`;
	const projects = `SELECT project_id FROM project_members WHERE role = 'OWNER' AND user_id IN (${users})`;
	await manager.query(`CREATE TEMP TABLE demo_projects ON COMMIT DROP AS ${projects}`);

	for (const statement of [
		'DELETE FROM tasks WHERE project_id IN (SELECT project_id FROM demo_projects)',
		'DELETE FROM task_statuses WHERE project_id IN (SELECT project_id FROM demo_projects)',
		'DELETE FROM project_members WHERE project_id IN (SELECT project_id FROM demo_projects)',
		'DELETE FROM projects WHERE id IN (SELECT project_id FROM demo_projects)',
		// Demo accounts that someone added to a real project leave it the way removal does.
		`UPDATE tasks SET assignee_id = NULL WHERE assignee_id IN (${users})`,
		`DELETE FROM project_members WHERE user_id IN (${users})`,
		`DELETE FROM project_invitations WHERE invited_by IN (${users})`,
		`DELETE FROM users WHERE id IN (${users})`,
	])
		await manager.query(statement);
}

async function createPeople(database: DataSource, password: string): Promise<Actors> {
	const passwordHash = await bcrypt.hash(password, 12);
	const repository = database.getRepository(User);
	const actors = {} as Actors;

	for (const person of Object.keys(PEOPLE) as Person[]) {
		const saved = await repository.save(
			repository.create({ ...PEOPLE[person], email: emailOf(person), passwordHash }),
		);
		actors[person] = { userId: saved.id, email: saved.email, isAdmin: saved.isAdmin };
	}

	return actors;
}

/** Each step goes through the services, so numbering, statuses, and progress follow the rules. */
async function addTask(
	app: INestApplicationContext,
	context: { projectId: string; statusIds: Map<string, string>; actors: Actors; owner: Actor },
	item: DemoTask,
): Promise<void> {
	const tasks = app.get(TasksService);
	const { projectId, statusIds, actors, owner } = context;
	const assigneeId = item.assignee ? actors[item.assignee].userId : undefined;
	const { id } = await tasks.create(
		projectId,
		{ title: item.title, description: item.description, assigneeId },
		owner,
	);
	await tasks.update(
		id,
		{
			startDate: daysFromToday(item.start),
			dueDate: daysFromToday(item.due),
			priority: item.priority,
			estimatedHours: item.hours,
		},
		owner,
	);

	if (item.status === 'Cancelled') await tasks.cancel(id, owner);
	else if (item.status !== 'To Do')
		await tasks.update(id, { statusId: statusIds.get(item.status) }, owner);

	if (item.progress !== undefined) await tasks.update(id, { progress: item.progress }, owner);
}

async function addStatuses(
	app: INestApplicationContext,
	projectId: string,
	demo: DemoProject,
	owner: Actor,
): Promise<Map<string, string>> {
	const service = app.get(TaskStatusesService);

	for (const status of demo.statuses ?? [])
		await service.create(projectId, { ...status, category: TaskStatus[status.category] }, owner);

	const statuses = await service.findForProject(projectId, owner);

	return new Map(statuses.map((status) => [status.name, status.id]));
}

async function createProject(
	app: INestApplicationContext,
	demo: DemoProject,
	actors: Actors,
): Promise<string> {
	const owner = actors[demo.owner];
	const projects = app.get(ProjectsService);
	const { id } = await projects.create(
		{ name: demo.name, description: demo.description, dueDate: daysFromToday(demo.due) },
		owner,
	);

	// Contract 19 adds members directly; it's for administrators, so the demo admin does it.
	for (const [person, role] of demo.members)
		await projects.assignMember(id, { userId: actors[person].userId, role }, actors.grace);

	const statusIds = await addStatuses(app, id, demo, owner);

	for (const item of demo.tasks)
		await addTask(app, { projectId: id, statusIds, actors, owner }, item);

	for (const invitation of demo.invitations ?? [])
		await app.get(InvitationsService).create(id, invitation, owner);

	if (demo.isCompleted) await projects.update(id, { status: ProjectStatus.COMPLETED }, owner);

	return id;
}

/** Prints each project's health, so a change to the data can be checked before a presentation. */
async function report(app: INestApplicationContext, ids: string[], actors: Actors): Promise<void> {
	for (const [index, id] of ids.entries()) {
		const demo = PROJECTS[index];
		const metrics = await app
			.get(MetricsService)
			.getProjectMetrics(id, actors[demo.owner], daysFromToday(0));
		const { health, healthLabel, pp, planned, overdue } = metrics;
		console.log(
			`  ${demo.name}: ${demo.tasks.length} tasks, ${healthLabel} ${health}, ` +
				`${pp}% done vs ${planned}% planned, ${overdue} overdue`,
		);
	}
}

async function hasDemo(database: DataSource): Promise<boolean> {
	return database.getRepository(User).existsBy({ email: emailOf('elena') });
}

/** The Northbridge Engineering demo. `--reset` replaces it; otherwise an existing demo is kept. */
async function seedDemo(): Promise<void> {
	const app = await NestFactory.createApplicationContext(AppModule, { logger: ['error', 'warn'] });

	try {
		const database = app.get(DataSource);
		const password = readPassword(app.get(ConfigService));

		if (process.argv.includes('--reset')) await database.transaction(resetDemo);
		else if (await hasDemo(database)) {
			console.log('The demo already exists. Run `npm run seed:demo -- --reset` to rebuild it.');
			return;
		}

		const actors = await createPeople(database, password);
		const ids: string[] = [];

		for (const demo of PROJECTS) ids.push(await createProject(app, demo, actors));

		console.log(`Demo seed complete. Sign in as ${emailOf('elena')} with SEED_DEMO_PASSWORD.`);
		await report(app, ids, actors);
	} finally {
		await app.close();
	}
}

void seedDemo().catch((error: unknown) => {
	console.error(error);
	process.exitCode = 1;
});
