import { ReactNode } from 'react';
import { PROJECT_ROLE_LABELS, ProjectRole } from '../../types/models';
import { ROLE_DESCRIPTIONS } from '../../types/team';

const ASSIGNABLE_ROLES: ProjectRole[] = ['MANAGER', 'MEMBER'];

interface RoleOptionsProps {
	value: ProjectRole;
	onChange: (role: ProjectRole) => void;
}

/** Ownership changes only through transfer, so only these two roles can be chosen. */
export function RoleOptions({ value, onChange }: RoleOptionsProps): ReactNode {
	return (
		<fieldset className="my-3">
			<legend className="mb-1.5 font-medium">Project role</legend>
			<div className="flex flex-col gap-2">
				{ASSIGNABLE_ROLES.map((role) => (
					<label
						key={role}
						className="flex cursor-pointer gap-2.5 rounded-input border border-line p-3 has-checked:border-primary has-checked:bg-primary-tint"
					>
						<input
							type="radio"
							name="role"
							checked={value === role}
							onChange={() => onChange(role)}
						/>
						<span>
							<span className="block font-medium">{PROJECT_ROLE_LABELS[role]}</span>
							<span className="block text-caption text-muted">{ROLE_DESCRIPTIONS[role]}</span>
						</span>
					</label>
				))}
			</div>
		</fieldset>
	);
}
