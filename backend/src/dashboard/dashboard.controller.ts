import { Controller, Get, Query } from '@nestjs/common';
import { CurrentUser } from '../auth/auth.decorators';
import { Actor, Summary } from '../common/types';
import { PageDto } from '../common/input.dto';
import { ProjectSummary } from '../projects/project.entity';
import { Task } from '../tasks/task.entity';
import { DashboardService } from './dashboard.service';

/** CRC DashboardController; contracts 32–34 always use the signed-in identity. */
@Controller('dashboard')
export class DashboardController {
	constructor(private readonly dashboard: DashboardService) {}

	@Get('projects') getMyProjects(
		@CurrentUser() actor: Actor,
		@Query() page: PageDto,
	): Promise<ProjectSummary[]> {
		return this.dashboard.getMyProjects(actor.userId, page);
	}

	@Get('tasks') getMyTasks(@CurrentUser() actor: Actor, @Query() page: PageDto): Promise<Task[]> {
		return this.dashboard.getMyTasks(actor.userId, page);
	}

	@Get('summary') getSummary(@CurrentUser() actor: Actor): Promise<Summary> {
		return this.dashboard.getTaskStatusSummary(actor.userId);
	}
}
