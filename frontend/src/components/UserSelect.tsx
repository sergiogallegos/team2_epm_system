import { ReactNode } from 'react';
import { useUsers } from '../hooks/useUsers';
import { ErrorMessage } from './ui/ErrorMessage';
import { FormField } from './ui/FormField';
import { Select } from './ui/Select';

interface UserSelectProps {
	token: string;
	path: string;
	name?: string;
	label?: string;
	required?: boolean;
	defaultValue?: string;
}

/** Show readable emails while submitting the stable ID expected by the API. */
export function UserSelect({
	token,
	path,
	name = 'userId',
	label = 'User',
	required = true,
	defaultValue = '',
}: UserSelectProps): ReactNode {
	const { users, loading, error } = useUsers(path, token);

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
									? 'No project members'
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
				<p className="my-3 text-muted">
					Invite someone from the project&apos;s Team tab before assigning a task.
				</p>
			)}
		</>
	);
}
