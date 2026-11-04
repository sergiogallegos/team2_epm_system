import { ReactNode } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell';
import { AcceptInvitePage } from './pages/AcceptInvitePage';
import { RequireSession } from './components/RequireSession';
import { HomePage } from './pages/HomePage';
import { MyWorkPage } from './pages/MyWorkPage';
import { ProjectBoardPage } from './pages/ProjectBoardPage';
import { ProjectDashboardPage } from './pages/ProjectDashboardPage';
import { ProjectLayoutPage } from './pages/ProjectLayoutPage';
import { ProjectListPage } from './pages/ProjectListPage';
import { ProjectTeamPage } from './pages/ProjectTeamPage';
import { SignInPage } from './pages/SignInPage';
import { SignUpPage } from './pages/SignUpPage';

/** Home opens the first project's List. Each project tab has its own URL. Settings is a modal in the shell and has no route. */
export function App(): ReactNode {
	return (
		<Routes>
			<Route path="/signin" element={<SignInPage />} />
			<Route path="/signup" element={<SignUpPage />} />
			<Route path="/invite/:token" element={<AcceptInvitePage />} />
			<Route element={<RequireSession />}>
				<Route element={<AppShell />}>
					<Route index element={<HomePage />} />
					<Route path="my-work" element={<MyWorkPage />} />
					<Route path="projects/:projectId" element={<ProjectLayoutPage />}>
						<Route index element={<Navigate to="list" replace />} />
						<Route path="list" element={<ProjectListPage />} />
						<Route path="board" element={<ProjectBoardPage />} />
						<Route path="dashboard" element={<ProjectDashboardPage />} />
						<Route path="team" element={<ProjectTeamPage />} />
					</Route>
				</Route>
			</Route>
			<Route path="*" element={<Navigate to="/" replace />} />
		</Routes>
	);
}
