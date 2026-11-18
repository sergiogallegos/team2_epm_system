import { ReactNode } from 'react';
import { useAction } from '../../../hooks/useAction';
import { useSignedInSession } from '../../../context/useSession';
import { Button } from '../../../components/common/Button';
import { Card } from '../../../components/common/Card';
import { ErrorMessage } from '../../../components/common/ErrorMessage';
import { PageTitle } from '../../../components/common/PageTitle';
import { SectionTitle } from '../../../components/common/SectionTitle';
import { StatusMessage } from '../../../components/common/StatusMessage';

interface WelcomePanelProps {
	onNewProject: () => void;
}

/** The starting point for someone who belongs to no project yet. */
export function WelcomePanel({ onNewProject }: WelcomePanelProps): ReactNode {
	const { actor } = useSignedInSession();
	const copy = useAction();

	return (
		<>
			<PageTitle>Welcome to EPMS, {actor.firstName}</PageTitle>
			<p className="my-3 text-muted">
				You&apos;re not part of any project yet. Choose how to start.
			</p>
			<div className="grid grid-cols-2 gap-3.5 max-md:grid-cols-1">
				<Card>
					<SectionTitle>Create a project</SectionTitle>
					<p className="my-3">
						Set up tasks and add your team. You&apos;ll be the project&apos;s Owner.
					</p>
					<Button onClick={onNewProject}>+ New project</Button>
				</Card>
				<Card>
					<SectionTitle>Join a team</SectionTitle>
					<p className="my-3 wrap-anywhere">Ask a project owner to add {actor.email}.</p>
					<Button
						variant="secondary"
						onClick={() =>
							void copy.run(() => navigator.clipboard.writeText(actor.email), 'Email copied.')
						}
					>
						Copy my email
					</Button>
					{copy.error && <ErrorMessage>{copy.error}</ErrorMessage>}
					{copy.message && <StatusMessage>{copy.message}</StatusMessage>}
				</Card>
			</div>
		</>
	);
}
