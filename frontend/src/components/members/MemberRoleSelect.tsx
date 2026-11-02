import { ReactNode } from 'react';
import { PROJECT_ROLE_LABELS, ProjectRole } from '../../types/models';
import { SelectInput } from '../ui/SelectInput';

const ASSIGNABLE_ROLES: ProjectRole[] = ['MANAGER', 'MEMBER'];

interface MemberRoleSelectProps {
	memberName: string;
	role: ProjectRole;
	isDisabled: boolean;
	onChange: (role: ProjectRole) => void;
}

export function MemberRoleSelect(props: MemberRoleSelectProps): ReactNode {
	return (
		<span className="w-36">
			<SelectInput
				aria-label={`Project role for ${props.memberName}`}
				disabled={props.isDisabled}
				value={props.role}
				onChange={(event) => props.onChange(event.target.value as ProjectRole)}
			>
				{ASSIGNABLE_ROLES.map((role) => (
					<option key={role} value={role}>
						{PROJECT_ROLE_LABELS[role]}
					</option>
				))}
			</SelectInput>
		</span>
	);
}
