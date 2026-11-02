import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Task } from '../tasks/task.entity';
import { UsersModule } from '../users/users.module';
import { CLOCK, MetricsService } from './metrics.service';
import { Project, ProjectMember } from './project.entity';
import { TaskStatusDefinition } from './task-status.entity';
import { ProjectsService } from './projects.service';
import { ProjectsController } from './projects.controller';

@Module({
	imports: [
		UsersModule,
		TypeOrmModule.forFeature([Project, ProjectMember, TaskStatusDefinition, Task]),
	],
	controllers: [ProjectsController],
	providers: [ProjectsService, MetricsService, { provide: CLOCK, useValue: () => new Date() }],
	exports: [ProjectsService, CLOCK],
})
export class ProjectsModule {}
