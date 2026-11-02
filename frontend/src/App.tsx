import { ReactNode } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell';
import { RequireSession } from './components/RequireSession';
import { MyWorkPage } from './pages/MyWorkPage';
import { ProjectLayoutPage } from './pages/ProjectLayoutPage';
import { ProjectPage } from './pages/ProjectPage';
import { ProjectTabPlaceholder } from './pages/ProjectTabPlaceholder';
import { SignInPage } from './pages/SignInPage';
import { SignUpPage } from './pages/SignUpPage';

/** Each project tab has its own URL. Settings is a modal in the shell and has no route. */
export function App(): ReactNode {
	return (
		<Routes>
			<Route path="/signin" element={<SignInPage />} />
			<Route path="/signup" element={<SignUpPage />} />
			<Route element={<RequireSession />}>
				<Route element={<AppShell />}>
					<Route index element={<MyWorkPage />} />
					<Route path="projects/:projectId" element={<ProjectLayoutPage />}>
						<Route index element={<Navigate to="list" replace />} />
						<Route path="list" element={<ProjectPage />} />
						<Route path="board" element={<ProjectTabPlaceholder tabName="Board" />} />
						<Route path="dashboard" element={<ProjectTabPlaceholder tabName="Dashboard" />} />
						<Route path="team" element={<ProjectTabPlaceholder tabName="Team" />} />
					</Route>
				</Route>
			</Route>
			<Route path="*" element={<Navigate to="/" replace />} />
		</Routes>
	);
}
