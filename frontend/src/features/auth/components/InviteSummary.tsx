import { ReactNode } from 'react';
import { getProjectKey } from '../../../utils/display';
import { InvitationPreview, PROJECT_ROLE_LABELS } from '../../../types/models';

interface InviteSummaryProps {
	preview: InvitationPreview;
}

export function InviteSummary({ preview }: InviteSummaryProps): ReactNode {
	return (
		<div className="flex items-center gap-3 rounded-input border border-primary-border bg-primary-tint p-3">
			<span className="grid size-9 flex-none place-items-center rounded-control bg-primary text-xs font-bold text-white">
				{getProjectKey(preview.projectName)}
			</span>
			<span className="min-w-0">
				<span className="block truncate font-semibold">{preview.projectName}</span>
				<span className="block text-caption text-ink-secondary">
					{preview.inviterName} invited you as a{' '}
					<strong>{PROJECT_ROLE_LABELS[preview.role]}</strong>
				</span>
			</span>
		</div>
	);
}
