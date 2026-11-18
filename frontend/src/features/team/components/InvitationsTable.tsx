import { ReactNode } from 'react';
import { Invitation, IssuedInvitation } from '../../../types/models';
import { InvitationRow } from './InvitationRow';

const HEADER_CLASS = 'text-tiny font-semibold tracking-wider text-ink-secondary uppercase';

interface InvitationsTableProps {
	projectId: string;
	invitations: Invitation[];
	onIssued: (invitation: IssuedInvitation) => Promise<void>;
	onChange: () => Promise<void>;
}

export function InvitationsTable(props: InvitationsTableProps): ReactNode {
	const { projectId, invitations, onIssued, onChange } = props;

	return (
		<section className="mt-7">
			<h2 className="mb-2.5 font-bold tracking-wide uppercase">Invitations</h2>
			<div className="rounded-card border border-line bg-card">
				<div className="grid grid-cols-team-invitations gap-3 px-4 py-3 max-md:hidden">
					<span className={HEADER_CLASS}>Email</span>
					<span className={HEADER_CLASS}>Last link created</span>
					<span className={HEADER_CLASS}>Role</span>
					<span className={HEADER_CLASS}>Status</span>
					<span />
				</div>
				<ul>
					{invitations.map((invitation) => (
						<InvitationRow
							key={invitation.id}
							projectId={projectId}
							invitation={invitation}
							onIssued={onIssued}
							onChange={onChange}
						/>
					))}
				</ul>
			</div>
		</section>
	);
}
