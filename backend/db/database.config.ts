import { ConfigService } from '@nestjs/config';
import { DataSourceOptions } from 'typeorm';
import { User } from '../src/users/user.entity';
import { Project, ProjectMember } from '../src/projects/project.entity';
import { Task } from '../src/tasks/task.entity';
import { InitialSchema1793059200000 } from './1793059200000-initial-schema';
import { AddUserFullName1793404800000 } from './1793404800000-add-user-full-name';
import { AddProjectMemberRole1793491200000 } from './1793491200000-add-project-member-role';

/** Shared by the app, migration command, and isolated PostgreSQL tests. */
export function databaseOptions(config: ConfigService): DataSourceOptions {
	return {
		type: 'postgres',
		url: config.getOrThrow<string>('DATABASE_URL'),
		entities: [User, Project, ProjectMember, Task],
		migrations: [
			InitialSchema1793059200000,
			AddUserFullName1793404800000,
			AddProjectMemberRole1793491200000,
		],
		synchronize: false,
	};
}
