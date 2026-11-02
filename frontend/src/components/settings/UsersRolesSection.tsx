import { ReactNode, useState } from 'react';
import { updateUserRole } from '../../api/account';
import { useAction } from '../../hooks/useAction';
import { useSignedInSession } from '../../hooks/useSession';
import { useUsers } from '../../hooks/useUsers';
import { Role, UserOption } from '../../types/models';
import { ErrorMessage } from '../ui/ErrorMessage';
import { Select } from '../ui/Select';
import { StatusMessage } from '../ui/StatusMessage';
import { SettingsHeading } from './SettingsHeading';

const ROLE_LABELS: Record<Role, string> = {
	TEAM_MEMBER: 'Team Member',
	PROJECT_MANAGER: 'Project Manager',
	ADMIN: 'Admin',
};

function UserRoleRow({ user, onChange }: { user: UserOption; onChange: () => void }): ReactNode {
	const { token } = useSignedInSession();
	const action = useAction();

	return (
		<li className="flex flex-wrap items-center gap-3 border-t border-line-row px-5 py-3 first:border-t-0">
			<span className="min-w-0 flex-1">
				<span className="block truncate font-medium">{user.fullName}</span>
				<span className="block truncate text-caption text-muted">{user.email}</span>
			</span>
			<span className="w-44">
				<Select
					aria-label={`Global role for ${user.fullName}`}
					disabled={action.busy}
					value={user.role}
					onChange={(event) =>
						void action.run(async () => {
							await updateUserRole(token, user.id, event.target.value as Role);
							onChange();
						})
					}
				>
					{Object.entries(ROLE_LABELS).map(([role, label]) => (
						<option key={role} value={role}>
							{label}
						</option>
					))}
				</Select>
			</span>
			{action.error && <ErrorMessage>{action.error}</ErrorMessage>}
		</li>
	);
}

/** Contract 20. Administrators only; the server enforces the same rule. */
export function UsersRolesSection(): ReactNode {
	const { token } = useSignedInSession();
	const [revision, setRevision] = useState(0);
	const { users, loading, error } = useUsers('/users', token, revision);

	return (
		<div className="flex flex-col gap-5">
			<SettingsHeading
				title="Users & roles"
				text="A new global role takes effect when that person signs in again. Existing sessions expire within an hour."
			/>
			{loading && <StatusMessage>Loading users…</StatusMessage>}
			{error && <ErrorMessage>{error}</ErrorMessage>}
			<ul className="rounded-card border border-line bg-white">
				{users.map((user) => (
					<UserRoleRow
						key={user.id}
						user={user}
						onChange={() => setRevision((value) => value + 1)}
					/>
				))}
			</ul>
		</div>
	);
}
