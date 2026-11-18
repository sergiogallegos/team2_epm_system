import { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { MyWorkView } from '../features/myWork/components/MyWorkView';
import { ErrorMessage } from '../components/common/ErrorMessage';
import { PageContent } from '../components/common/PageContent';
import { StatusMessage } from '../components/common/StatusMessage';
import { WelcomePanel } from '../features/myWork/components/WelcomePanel';
import { useMyWork } from '../features/myWork/hooks/useMyWork';
import { OPEN_TASK_STATE } from '../features/tasks/hooks/useOpenTask';
import { useSignedInSession } from '../context/useSession';
import { useShellActions } from '../context/useShellActions';
import { useShellOutlet } from '../hooks/useShellOutlet';
import { Task } from '../types/models';
import { getLocalToday } from '../utils/workingDays';
import { PagePadding } from '../components/common/PagePadding';

/** Personal work (R4.1): your tasks and projects, from the read-only endpoints of contracts 32–37. */
export function MyWorkPage(): ReactNode {
	const { token } = useSignedInSession();
	const navigate = useNavigate();
	const { projectsState } = useShellOutlet();
	const { onNewProject } = useShellActions();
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
