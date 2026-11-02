import { Injectable } from '@nestjs/common';
import { PageDto } from '../common/input.dto';
import { Summary } from '../common/types';
import { ProjectSummary } from '../projects/project.entity';
import { ProjectsService } from '../projects/projects.service';
import { Task } from '../tasks/task.entity';
import { TasksService } from '../tasks/tasks.service';

/** CRC DashboardService, contracts 35–37. Reads through services and never writes. */
@Injectable()
export class DashboardService {
	constructor(
		private readonly projects: ProjectsService,
		private readonly tasks: TasksService,
	) {}

	getMyProjects(userId: string, page: PageDto): Promise<ProjectSummary[]> {
		return this.projects.findAllForUser(userId, page);
	}

	getMyTasks(userId: string, page: PageDto): Promise<Task[]> {
		return this.tasks.findAssignedTo(userId, page);
	}

	getTaskStatusSummary(userId: string): Promise<Summary> {
		return this.tasks.countByStatus(userId);
	}
}
