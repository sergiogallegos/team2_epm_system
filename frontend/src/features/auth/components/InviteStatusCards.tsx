import { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { AcceptedInvitation, PROJECT_ROLE_LABELS } from '../../../types/models';
import { ErrorMessage } from '../../../components/common/ErrorMessage';
import { StatusMessage } from '../../../components/common/StatusMessage';
import { AuthCard } from './AuthCard';

const LINK_CLASS = 'text-center font-medium text-primary underline';

export function InviteJoined({ joined }: { joined: AcceptedInvitation }): ReactNode {
	return (
		<AuthCard
			title="You're in."
			subtitle={`You joined ${joined.projectName} as a ${PROJECT_ROLE_LABELS[joined.role]}.`}
		>
			<Link className={LINK_CLASS} to={`/projects/${joined.projectId}/list`}>
				Open project
			</Link>
		</AuthCard>
	);
}

export function InviteChecking(): ReactNode {
	return (
		<AuthCard title="Your invitation" subtitle="One moment.">
			<StatusMessage>Checking your invitation…</StatusMessage>
		</AuthCard>
	);
}

export function InviteFailed({ message }: { message: string }): ReactNode {
	return (
		<AuthCard title="Your invitation" subtitle="We couldn't check this link. Try again.">
			<ErrorMessage>{message}</ErrorMessage>
		</AuthCard>
	);
}

/** Generic by contract 55: a replaced token can no longer be traced to whoever sent it. */
export function InviteInvalid(): ReactNode {
	return (
		<AuthCard
			title="This invitation is no longer valid"
			subtitle="It expired, was cancelled, or was replaced. Ask the person who invited you to send you a new invitation."
		>
			<Link className={LINK_CLASS} to="/">
				Go to EPMS
			</Link>
		</AuthCard>
	);
}
