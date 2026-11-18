import { ReactNode } from 'react';
import { countOpenByProject, getMyAttention, getMyWorkFigures, getOpenTasks } from '../myWork';
import { HealthLabel, ProjectSummary, Task } from '../../../types/models';
import { FILL_ROW_SCROLL } from '../../dashboard/components/DashboardCard';
import { StatusCard } from '../../dashboard/components/StatusCard';
import { MyAttentionCard, MyOpenTasksCard } from './MyTaskCards';
import { MyProjectsCard } from './MyProjectsCard';
import { MyWorkKpis } from './MyWorkKpis';

/** On desktop each row fills its share of the window, so the cards' lists scroll instead. */
const CARD_ROW =
	'grid grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] gap-4 max-lg:grid-cols-1 lg:min-h-0 lg:grid-rows-[minmax(0,1fr)]';

interface MyWorkViewProps {
	tasks: Task[];
	projects: ProjectSummary[];
	health: Map<string, HealthLabel>;
	today: string;
	onOpenTask: (task: Task) => void;
}

/** Laid out like the project Dashboard, for your own tasks across every project. */
export function MyWorkView({
	tasks,
	projects,
	health,
	today,
	onOpenTask,
}: MyWorkViewProps): ReactNode {
	const figures = getMyWorkFigures(tasks, today);
	const projectNames = new Map(projects.map((project) => [project.id, project.name]));
	const { open, inProgress, done } = figures;
	const statusCounts = { todo: open - inProgress, inProgress, done };

	return (
		// Rows keep a minimum height, so a short window scrolls the page rather than squashing cards.
		<div className="flex flex-col gap-4 lg:grid lg:h-full lg:grid-rows-[auto_auto_minmax(10rem,1fr)_minmax(10rem,1fr)]">
			<header>
				<h1 className="text-2xl font-bold">My work</h1>
				<p className="text-muted">Your tasks across every project.</p>
			</header>
			<MyWorkKpis figures={figures} />
			<div className={CARD_ROW}>
				<MyAttentionCard items={getMyAttention(tasks, today)} {...{ projectNames, onOpenTask }} />
				<StatusCard
					metrics={{ statusCounts }}
					note="Your tasks; cancelled not counted"
					scrollClass={FILL_ROW_SCROLL}
				/>
			</div>
			<div className={CARD_ROW}>
				<MyOpenTasksCard tasks={getOpenTasks(tasks)} {...{ projectNames, onOpenTask }} />
				<MyProjectsCard
					projects={projects}
					openCounts={countOpenByProject(tasks)}
					health={health}
				/>
			</div>
		</div>
	);
}
