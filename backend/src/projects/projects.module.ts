import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModule } from '../users/users.module';
import { Project, ProjectMember } from './project.entity';
import { TaskStatusDefinition } from './task-status.entity';
import { ProjectsService } from './projects.service';
import { ProjectsController } from './projects.controller';

@Module({
	imports: [UsersModule, TypeOrmModule.forFeature([Project, ProjectMember, TaskStatusDefinition])],
	controllers: [ProjectsController],
	providers: [ProjectsService],
	exports: [ProjectsService],
})
export class ProjectsModule {}
