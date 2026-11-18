import { ReactNode } from 'react';
import { InvitationPreview } from '../../../types/models';
import { Button } from '../../../components/common/Button';
import { ErrorMessage } from '../../../components/common/ErrorMessage';
import { StatusMessage } from '../../../components/common/StatusMessage';

interface InviteSignedInProps {
	preview: InvitationPreview;
	actorEmail: string | null;
	isBusy: boolean;
	error: string;
	onJoin: () => void;
	onSignOut: () => void;
}

/** The server also checks the email; this only explains the refusal before it happens. */
export function InviteSignedIn(props: InviteSignedInProps): ReactNode {
	const { preview, actorEmail, isBusy, error, onJoin, onSignOut } = props;

	if (!actorEmail) return <StatusMessage>Loading your account…</StatusMessage>;

	if (actorEmail !== preview.email)
		return (
			<>
				<p className="text-center text-ink-secondary">
					This invitation is for <strong className="wrap-anywhere">{preview.email}</strong>, but
					you&apos;re signed in as <strong className="wrap-anywhere">{actorEmail}</strong>.
				</p>
				<Button variant="secondary" onClick={onSignOut}>
					Log out
				</Button>
			</>
		);

	return (
		<>
			{error && <ErrorMessage>{error}</ErrorMessage>}
			<Button disabled={isBusy} onClick={onJoin}>
				{isBusy ? 'Joining…' : 'Join project'}
			</Button>
		</>
	);
}
