import { BadRequestException, ConflictException, ForbiddenException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { TasksService } from './tasks.service';
import { Task } from './task.entity';
import { ProjectsService } from '../projects/projects.service';
import { UsersService } from '../users/users.service';
import { PolicyService } from '../common/policy.service';
import { Role, TaskStatus } from '../common/types';

/** Mocks isolate the membership rule from PostgreSQL and HTTP. */
describe('contract 26 task assignment', () => {
	const actor = { userId: 'manager', email: 'manager@example.com', role: Role.PROJECT_MANAGER };
	const task = {
		id: 'task',
		projectId: 'project',
		assigneeId: 'old-member',
		status: TaskStatus.TODO,
	};
	const manager = { findOne: jest.fn(), save: jest.fn() };
	const repository = {
		manager: {
			transaction: (run: (inner: typeof manager) => Promise<unknown>) => run(manager),
		},
	};
	const projects = {
		isMember: jest.fn(),
		requireManagement: jest.fn(),
		requireWritable: jest.fn(),
	};
	const users = { findById: jest.fn() };
	const service = new TasksService(
		repository as unknown as Repository<Task>,
		projects as unknown as ProjectsService,
		users as unknown as UsersService,
		new PolicyService(),
	);
	beforeEach(() => {
		jest.resetAllMocks();
		manager.findOne.mockResolvedValue({ ...task });
		manager.save.mockImplementation((saved: unknown) => Promise.resolve(saved));
		users.findById.mockResolvedValue({ id: 'new-member' });
	});

	test('stores a project member as the assignee', async () => {
		projects.isMember.mockResolvedValue(true);
		await service.assign('task', 'new-member', actor);
		expect(manager.save).toHaveBeenCalledWith(
			expect.objectContaining({ assigneeId: 'new-member' }),
		);
	});

	test('rejects a nonmember', async () => {
		projects.isMember.mockResolvedValue(false);
		await expect(service.assign('task', 'outsider', actor)).rejects.toThrow(BadRequestException);
	});

	test('does not write when the assignee is not a member', async () => {
		projects.isMember.mockResolvedValue(false);
		await service.assign('task', 'outsider', actor).catch(() => undefined);
		expect(manager.save).not.toHaveBeenCalled();
	});

	test('checks read-only inside the transaction, so it holds the shared project lock', async () => {
		projects.isMember.mockResolvedValue(true);
		await service.assign('task', 'new-member', actor);
		expect(projects.requireWritable).toHaveBeenCalledWith('project', manager);
	});

	test('does not write when the project is read-only', async () => {
		projects.requireWritable.mockRejectedValue(new ConflictException());
		await expect(service.assign('task', 'new-member', actor)).rejects.toThrow(ConflictException);
		expect(manager.save).not.toHaveBeenCalled();
	});

	test('does not write when the actor cannot manage the task project', async () => {
		projects.requireManagement.mockRejectedValue(new ForbiddenException());
		await expect(service.assign('task', 'new-member', actor)).rejects.toThrow(ForbiddenException);
		expect(manager.save).not.toHaveBeenCalled();
	});
});
