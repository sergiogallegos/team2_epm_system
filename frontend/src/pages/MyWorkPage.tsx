import { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { MyWorkView } from '../components/myWork/MyWorkView';
import { ErrorMessage } from '../components/ui/ErrorMessage';
import { PageContent } from '../components/ui/PageContent';
import { StatusMessage } from '../components/ui/StatusMessage';
import { WelcomePanel } from '../components/WelcomePanel';
import { useMyWork } from '../hooks/useMyWork';
import { OPEN_TASK_STATE } from '../hooks/useOpenTask';
import { useSignedInSession } from '../hooks/useSession';
import { useShellOutlet } from '../hooks/useShellOutlet';
import { Task } from '../types/models';
import { getLocalToday } from '../types/workingDays';
import { PagePadding } from '../components/ui/PagePadding';

/** Personal work (R4.1): your tasks and projects, from the read-only endpoints of contracts 32–37. */
export function MyWorkPage(): ReactNode {
	const { token } = useSignedInSession();
	const navigate = useNavigate();
	const { projectsState, onNewProject } = useShellOutlet();
	const { projects } = projectsState;
	const work = useMyWork(token, projects);
	// The Task modal needs its project's statuses and members, so the task opens in its List.
	const openTask = (task: Task): void =>
		void navigate(`/projects/${task.projectId}/list`, { state: OPEN_TASK_STATE(task.id) });

	if (!projectsState.isLoading && projects.length === 0)
		return (
			<PageContent>
				<WelcomePanel onNewProject={onNewProject} />
			</PageContent>
		);

	return (
		<PagePadding className="lg:h-full">
			{work.error && <ErrorMessage>{work.error}</ErrorMessage>}
			{work.isLoading && !work.error && <StatusMessage>Loading your work…</StatusMessage>}
			{!work.isLoading && !work.error && (
				<MyWorkView {...work} projects={projects} today={getLocalToday()} onOpenTask={openTask} />
			)}
		</PagePadding>
	);
}
