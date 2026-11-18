import { ReactNode, useEffect, useState } from 'react';
import {
	cancelInvitation,
	createInvitation,
	regenerateInvitation,
} from '../../../services/invitations';
import { useAction } from '../../../hooks/useAction';
import { useSignedInSession } from '../../../context/useSession';
import { Invitation, IssuedInvitation } from '../../../types/models';
import { formatCooldown, getCooldownSeconds } from '../team';
import { Button } from '../../../components/common/Button';
import { ErrorMessage } from '../../../components/common/ErrorMessage';

const ONE_SECOND = 1000;

/** Seconds left on the regenerate cooldown, ticking only while there are some. */
function useCooldown(lastLinkAt: string): number {
	const [now, setNow] = useState(() => Date.now());
	const seconds = getCooldownSeconds(lastLinkAt, now);

	useEffect(() => {
		if (seconds === 0) return;

		const timer = setInterval(() => setNow(Date.now()), ONE_SECOND);

		return () => clearInterval(timer);
	}, [seconds]);

	return seconds;
}

interface InvitationActionsProps {
	projectId: string;
	invitation: Invitation;
	onIssued: (invitation: IssuedInvitation) => Promise<void>;
	onChange: () => Promise<void>;
}

/** A pending link can be replaced or stopped. A cancelled email can be invited again. */
export function InvitationActions(props: InvitationActionsProps): ReactNode {
	const { projectId, invitation, onIssued, onChange } = props;
	const { id, email, role, status, lastLinkAt } = invitation;
	const { token } = useSignedInSession();
	const action = useAction();
	const cooldown = useCooldown(lastLinkAt);
	const button = (label: string, run: () => Promise<void>, isDisabled = false): ReactNode => (
		<Button
			size="small"
			variant="secondary"
			disabled={action.busy || isDisabled}
			onClick={() => void action.run(run)}
		>
			{label}
		</Button>
	);
	const regenerateLabel = cooldown > 0 ? `Regenerate in ${formatCooldown(cooldown)}` : 'Regenerate';

	return (
		<span className="flex flex-wrap items-center justify-end gap-2 max-md:justify-start">
			{status !== 'PENDING' &&
				button('Invite again', async () =>
					onIssued(await createInvitation(token, projectId, { email, role })),
				)}
			{status === 'PENDING' &&
				button(
					regenerateLabel,
					async () => onIssued(await regenerateInvitation(token, projectId, id)),
					cooldown > 0,
				)}
			{status === 'PENDING' &&
				button('Cancel', async () => {
					await cancelInvitation(token, projectId, id);
					await onChange();
				})}
			{action.error && <ErrorMessage>{action.error}</ErrorMessage>}
		</span>
	);
}
