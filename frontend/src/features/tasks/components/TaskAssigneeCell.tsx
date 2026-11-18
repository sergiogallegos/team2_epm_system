import { ReactNode } from 'react';
import { AssigneeAvatar } from '../../../components/common/AssigneeAvatar';

interface TaskAssigneeCellProps {
	fullName: string | null;
}

export function TaskAssigneeCell({ fullName }: TaskAssigneeCellProps): ReactNode {
	return (
		<span className="flex min-w-0 items-center gap-2">
			<AssigneeAvatar fullName={fullName} />
			<span className={fullName ? 'truncate' : 'truncate text-muted'}>
				{fullName ?? 'Unassigned'}
			</span>
		</span>
	);
}
