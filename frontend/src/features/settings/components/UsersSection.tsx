import { ReactNode, useState } from 'react';
import { updateUserAdmin } from '../../../services/account';
import { useAction } from '../../../hooks/useAction';
import { useSignedInSession } from '../../../context/useSession';
import { useUsers } from '../../../hooks/useUsers';
import { UserOption } from '../../../types/models';
import { ErrorMessage } from '../../../components/common/ErrorMessage';
import { StatusMessage } from '../../../components/common/StatusMessage';
import { Toggle } from '../../../components/common/Toggle';
import { SettingsHeading } from './SettingsHeading';

function UserRow({ user, onChange }: { user: UserOption; onChange: () => void }): ReactNode {
	const { token, actor } = useSignedInSession();
	const action = useAction();
	const isSelf = user.id === actor.userId;

	return (
		<li className="flex flex-wrap items-center gap-3 border-t border-line-row px-5 py-3 first:border-t-0">
			<span className="min-w-0 flex-1">
				<span className="block truncate font-medium">
					{user.fullName}
					{isSelf && <span className="font-normal text-muted"> (you)</span>}
				</span>
				<span className="block truncate text-caption text-muted">{user.email}</span>
			</span>
			<span className="flex items-center gap-2.5 text-caption">
				Administrator
				<Toggle
					label={`Administrator access for ${user.fullName}`}
					isOn={user.isAdmin}
					isDisabled={isSelf || action.busy}
					onChange={(isAdmin) =>
						void action.run(async () => {
							await updateUserAdmin(token, user.id, isAdmin);
							onChange();
						})
					}
				/>
			</span>
			{action.error && <ErrorMessage>{action.error}</ErrorMessage>}
		</li>
	);
}

/** Contract 20, amended by decision 43. Administrators only; the server enforces the same rule. */
export function UsersSection(): ReactNode {
	const { token } = useSignedInSession();
	const [revision, setRevision] = useState(0);
	const { users, loading, error } = useUsers('/users', token, revision);

	return (
		<div className="flex flex-col gap-5">
			<SettingsHeading
				title="Users"
				text="Everyone else's access comes from their project roles. A change takes effect when that person logs in again; existing sessions expire within an hour."
			/>
			{loading && <StatusMessage>Loading users…</StatusMessage>}
			{error && <ErrorMessage>{error}</ErrorMessage>}
			<ul className="rounded-card border border-line bg-card">
				{users.map((user) => (
					<UserRow key={user.id} user={user} onChange={() => setRevision((value) => value + 1)} />
				))}
			</ul>
		</div>
	);
}
