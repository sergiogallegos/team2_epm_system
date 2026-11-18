import { ReactNode } from 'react';
import { LogoMark } from '../../../components/common/LogoMark';

interface AuthCardProps {
	title: string;
	subtitle: string;
	children: ReactNode;
}

/** The centered card shared by the sign-in and sign-up pages. */
export function AuthCard({ title, subtitle, children }: AuthCardProps): ReactNode {
	return (
		<div className="grid min-h-screen grid-rows-shell bg-canvas">
			<div className="flex items-center gap-2.5 border-b border-line bg-card px-5">
				<span className="rounded-control bg-primary px-2.5 py-1 text-caption font-bold tracking-wide text-white">
					EPMS
				</span>
				<span className="font-medium text-muted">Team 2</span>
			</div>
			<main className="flex items-center justify-center p-6">
				<div className="flex w-full max-w-105 flex-col gap-4 rounded-dialog border border-auth-card-border bg-auth-card px-8.5 pt-8 pb-6">
					<div className="flex items-center justify-center gap-2.5 text-xl font-bold">
						<LogoMark />
						<span>EPMS</span>
					</div>
					<div className="mb-2.5 text-center">
						<h1 className="mb-1.5 text-2xl font-bold">{title}</h1>
						<p className="text-base text-muted">{subtitle}</p>
					</div>
					{children}
					<div className="mt-4 text-center text-xs text-subtle">
						© 2026 EPMS. All rights reserved.
					</div>
				</div>
			</main>
		</div>
	);
}
