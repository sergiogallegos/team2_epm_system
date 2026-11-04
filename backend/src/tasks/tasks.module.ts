import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModule } from '../users/users.module';
import { ProjectsModule } from '../projects/projects.module';
import { TaskStatusDefinition } from '../projects/task-status.entity';
import { Task } from './task.entity';
import { TaskStatusesController } from './task-statuses.controller';
import { TaskStatusesService } from './task-statuses.service';
import { TasksService } from './tasks.service';
import { TasksController } from './tasks.controller';

@Module({
	imports: [UsersModule, ProjectsModule, TypeOrmModule.forFeature([Task, TaskStatusDefinition])],
	controllers: [TasksController, TaskStatusesController],
	providers: [TasksService, TaskStatusesService],
	exports: [TasksService],
})
export class TasksModule {}
