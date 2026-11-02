import { ReactNode } from 'react';
import { Icon } from '../../layout/Icon';

interface MemberNoticeProps {
	canEdit: boolean;
	isReadOnly?: boolean;
	assigneeName: string | undefined;
}

/** Tells a Member why most of the task is locked. */
export function MemberNotice({ canEdit, isReadOnly, assigneeName }: MemberNoticeProps): ReactNode {
	const memberText = canEdit
		? "You're a Member. On tasks assigned to you, you can change the status and progress."
		: `This task is assigned to ${assigneeName ?? 'nobody'}. As a Member you can view it, but not change it.`;

	return (
		<p className="-mt-1 mb-3 flex items-center gap-2 rounded-input border border-primary-border bg-primary-tint px-3.5 py-2 text-caption text-primary-hover">
			<Icon name="lock" size={14} />
			{isReadOnly
				? 'This project is completed, so its tasks are read-only until it is set back to Active.'
				: memberText}
		</p>
	);
}
