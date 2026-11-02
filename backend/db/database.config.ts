import { ConfigService } from '@nestjs/config';
import { DataSourceOptions } from 'typeorm';
import { User } from '../src/users/user.entity';
import { Project, ProjectMember } from '../src/projects/project.entity';
import { Task } from '../src/tasks/task.entity';
import { InitialSchema1793059200000 } from './1793059200000-initial-schema';
import { AddUserFullName1793404800000 } from './1793404800000-add-user-full-name';
import { AddProjectMemberRole1793491200000 } from './1793491200000-add-project-member-role';
import { AddTaskFields1793577600000 } from './1793577600000-add-task-fields';
import { AddTaskStatuses1793664000000 } from './1793664000000-add-task-statuses';
import { ActivateOpenStatuses1793750400000 } from './1793750400000-activate-open-statuses';
import { AddProjectInvitations1793836800000 } from './1793836800000-add-project-invitations';
import { AddSettings1793923200000 } from './1793923200000-add-settings';
import { ProjectInvitation } from '../src/invitations/invitation.entity';
import { TaskStatusDefinition } from '../src/projects/task-status.entity';

/** Shared by the app, migration command, and isolated PostgreSQL tests. */
export function databaseOptions(config: ConfigService): DataSourceOptions {
	return {
		type: 'postgres',
		url: config.getOrThrow<string>('DATABASE_URL'),
		entities: [User, Project, ProjectMember, Task, TaskStatusDefinition, ProjectInvitation],
		migrations: [
			InitialSchema1793059200000,
			AddUserFullName1793404800000,
			AddProjectMemberRole1793491200000,
			AddTaskFields1793577600000,
			AddTaskStatuses1793664000000,
			ActivateOpenStatuses1793750400000,
			AddProjectInvitations1793836800000,
			AddSettings1793923200000,
		],
		synchronize: false,
	};
}
