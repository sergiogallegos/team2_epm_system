import { ReactNode } from 'react';
import { formatDateWithYear } from '../../../utils/display';
import { Invitation, IssuedInvitation, PROJECT_ROLE_LABELS } from '../../../types/models';
import { getLocalToday } from '../../../utils/workingDays';
import { cx } from '../../../utils/cx';
import { InvitationActions } from './InvitationActions';

interface InvitationRowProps {
	projectId: string;
	invitation: Invitation;
	onIssued: (invitation: IssuedInvitation) => Promise<void>;
	onChange: () => Promise<void>;
}

export function InvitationRow(props: InvitationRowProps): ReactNode {
	const { invitation } = props;
	const { email, role, status, lastLinkAt, expiresAt } = invitation;
	const isPending = status === 'PENDING';
	const isExpired = isPending && new Date(expiresAt).getTime() <= Date.now();

	return (
		<li className="grid grid-cols-team-invitations items-center gap-3 border-t border-line-row px-4 py-3 max-md:grid-cols-1 max-md:gap-1.5">
			<span className="truncate font-medium" title={email}>
				{email}
			</span>
			<span className="text-caption text-muted">
				{formatDateWithYear(getLocalToday(new Date(lastLinkAt)))}
			</span>
			<span className="text-caption">{PROJECT_ROLE_LABELS[role]}</span>
			<span className="flex flex-wrap items-center gap-1.5 text-caption">
				<span
					className={cx(
						'rounded-badge border px-2 py-0.5 text-tiny font-semibold',
						isPending
							? 'border-primary-border bg-primary-tint text-primary'
							: 'border-danger-border bg-danger-bg text-danger',
					)}
				>
					{isPending ? 'Pending' : 'Cancelled'}
				</span>
				{isExpired && <span className="text-danger">Link expired</span>}
			</span>
			<InvitationActions {...props} />
		</li>
	);
}
