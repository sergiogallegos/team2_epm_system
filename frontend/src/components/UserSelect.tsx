import { ReactNode } from 'react';
import { useUsers } from '../hooks/useUsers';
import { ErrorMessage } from './ui/ErrorMessage';
import { FormField } from './ui/FormField';
import { Select } from './ui/Select';

interface UserSelectProps {
	token: string;
	path?: string;
	name?: string;
	label?: string;
	required?: boolean;
	defaultValue?: string;
}

/** Show readable emails while submitting the stable ID expected by the API. */
export function UserSelect({
	token,
	path = '/users',
	name = 'userId',
	label = 'User',
	required = true,
	defaultValue = '',
}: UserSelectProps): ReactNode {
	const { users, loading, error } = useUsers(path, token);

	const isProjectList = path.startsWith('/projects/');
	const emptyLabel = isProjectList ? 'No project members' : 'No registered users';
	const emptyMessage = isProjectList
		? "Invite someone from the project's Team tab before assigning a task."
		: 'No users are registered yet. Each person registers once and can join multiple projects.';

	return (
		<>
			<FormField label={label}>
				<Select key={String(loading)} name={name} required={required} defaultValue={defaultValue}>
					<option value="">
						{loading
							? 'Loading users…'
							: error
								? 'Users unavailable'
								: users.length === 0
									? emptyLabel
									: required
										? 'Select a user'
										: 'Unassigned'}
					</option>
					{users.map((user) => (
						<option key={user.id} value={user.id}>
							{user.email ?? user.fullName}
						</option>
					))}
				</Select>
			</FormField>
			{error && <ErrorMessage>{error}</ErrorMessage>}
			{!loading && !error && users.length === 0 && (
				<p className="my-3 text-muted">{emptyMessage}</p>
			)}
		</>
	);
}
