import { ReactNode, useEffect, useState } from 'react';
import { request } from './api/client';
import { Actor, Project } from './types/models';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { ProjectPage } from './pages/ProjectPage';

/** A small in-memory session keeps setup and navigation easy to follow. */
export function App(): ReactNode {
	const [token, setToken] = useState('');
	const [actor, setActor] = useState<Actor | null>(null);
	const [project, setProject] = useState<Project | null>(null);
	const [error, setError] = useState('');
	useEffect(() => {
		if (!token) return;

		let active = true;
		request<Actor>('/auth/me', token)
			.then((user) => {
				if (active) setActor(user);
			})
			.catch((failure: Error) => {
				if (active) setError(failure.message);
			});

		return () => {
			active = false;
		};
	}, [token]);

	function logout(): void {
		setToken('');
		setActor(null);
		setProject(null);
		setError('');
	}

	if (!token) return <LoginPage onLogin={setToken} />;

	return (
		<>
			<header>
				<strong>
					EPMS <small>Team 2</small>
				</strong>
				<span>
					{actor?.email} · {actor?.role.replaceAll('_', ' ')}
				</span>
				<button className="secondary" onClick={logout}>
					Sign out
				</button>
			</header>
			<main>
				{error ? (
					<p role="alert">{error} Sign out and try again.</p>
				) : !actor ? (
					<p role="status">Loading profile…</p>
				) : project ? (
					<ProjectPage
						project={project}
						actor={actor}
						token={token}
						onBack={() => setProject(null)}
					/>
				) : (
					<DashboardPage actor={actor} token={token} onOpen={setProject} />
				)}
			</main>
		</>
	);
}
