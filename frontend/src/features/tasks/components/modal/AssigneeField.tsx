import { ReactNode } from 'react';
import { ProjectMember } from '../../../../types/models';
import { Icon } from '../../../../components/common/Icon';
import { Select } from '../../../../components/common/Select';
import { AssigneeAvatar } from '../../../../components/common/AssigneeAvatar';

interface AssigneeFieldProps {
	assigneeId: string | null;
	members: ProjectMember[];
	currentUserId: string;
	canEdit: boolean;
	onChange: (assigneeId: string | null) => void;
}

export function AssigneeField(props: AssigneeFieldProps): ReactNode {
	const { assigneeId, members } = props;
	const assignee = members.find((member) => member.id === assigneeId);

	return (
		<label className="flex items-center gap-2">
			<span className="text-caption text-ink-secondary">Assigned to</span>
			{props.canEdit ? (
				<Select
					variant="inline"
					className="rounded-input border border-line-strong bg-card py-1.75 pl-3 font-medium"
					value={assigneeId ?? ''}
					onChange={(event) => props.onChange(event.target.value || null)}
				>
					<option value="">Unassigned</option>
					{members.map((member) => (
						<option key={member.id} value={member.id}>
							{member.fullName}
						</option>
					))}
				</Select>
			) : (
				<span className="flex items-center gap-2 font-medium">
					<Icon name="lock" size={13} />
					<AssigneeAvatar fullName={assignee?.fullName ?? null} />
					{assignee?.fullName ?? 'Unassigned'}
					{assigneeId === props.currentUserId && (
						<span className="rounded-badge border border-primary-border bg-primary-tint px-1.5 text-xs text-primary">
							You
						</span>
					)}
				</span>
			)}
		</label>
	);
}
