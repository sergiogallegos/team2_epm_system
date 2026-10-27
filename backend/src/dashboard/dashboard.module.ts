import { Module } from '@nestjs/common';
import { ProjectsModule } from '../projects/projects.module';
import { TasksModule } from '../tasks/tasks.module';
import { DashboardService } from './dashboard.service';
import { DashboardController } from './dashboard.controller';

@Module({
	imports: [ProjectsModule, TasksModule],
	controllers: [DashboardController],
	providers: [DashboardService],
	exports: [],
})
export class DashboardModule {}
