import { lazy, ReactNode, Suspense } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { AppShell } from './components/layout/AppShell';
import { PageContent } from './components/common/PageContent';
import { StatusMessage } from './components/common/StatusMessage';
import { AcceptInvitePage } from './pages/AcceptInvitePage';
import { RequireSession } from './routes/RequireSession';
import { HomePage } from './pages/HomePage';
import { MyWorkPage } from './pages/MyWorkPage';
import { ProjectBoardPage } from './pages/ProjectBoardPage';
import { ProjectLayoutPage } from './pages/ProjectLayoutPage';
import { ProjectListPage } from './pages/ProjectListPage';
import { SignInPage } from './pages/SignInPage';
import { SignUpPage } from './pages/SignUpPage';

// Loaded on first visit, so the List and Board, which most visits open, start sooner.
const ProjectDashboardPage = lazy(() =>
	import('./pages/ProjectDashboardPage').then((page) => ({ default: page.ProjectDashboardPage })),
);
const ProjectTeamPage = lazy(() =>
	import('./pages/ProjectTeamPage').then((page) => ({ default: page.ProjectTeamPage })),
);

function Lazy({ children }: { children: ReactNode }): ReactNode {
	return (
		<Suspense
			fallback={
				<PageContent>
					<StatusMessage>Loading…</StatusMessage>
				</PageContent>
			}
		>
			{children}
		</Suspense>
	);
}

/** Home opens the first project's List. Each project tab has its own URL. Settings is a modal in the shell and has no route. */
export function App(): ReactNode {
	const { pathname } = useLocation();

	return (
		<ErrorBoundary resetKey={pathname}>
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
							<Route
								path="dashboard"
								element={
									<Lazy>
										<ProjectDashboardPage />
									</Lazy>
								}
							/>
							<Route
								path="team"
								element={
									<Lazy>
										<ProjectTeamPage />
									</Lazy>
								}
							/>
						</Route>
					</Route>
				</Route>
				<Route path="*" element={<Navigate to="/" replace />} />
			</Routes>
		</ErrorBoundary>
	);
}
