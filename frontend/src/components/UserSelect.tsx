import { ReactNode } from 'react';
import { useUsers } from '../hooks/useUsers';
import { ErrorMessage } from './ui/ErrorMessage';
import { FormField } from './ui/FormField';
import { SelectInput } from './ui/SelectInput';

interface UserSelectProps {
	token: string;
	path?: string;
	name?: string;
	label?: string;
	required?: boolean;
	defaultValue?: string;
	revision?: number;
	excludeIds?: string[];
}

/** Show readable emails while submitting the stable ID expected by the API. */
export function UserSelect({
	token,
	path = '/users',
	name = 'userId',
	label = 'User',
	required = true,
	defaultValue = '',
	revision = 0,
	excludeIds = [],
}: UserSelectProps): ReactNode {
	const { users, loading, error } = useUsers(path, token, revision);

	const options = users.filter((user) => !excludeIds.includes(user.id));

	const isProjectList = path.startsWith('/projects/');
	const allUsersAreMembers = users.length > 0 && options.length === 0;
	const emptyLabel = allUsersAreMembers
		? 'Everyone is already a member'
		: isProjectList
			? 'No project members'
			: 'No registered users';
	const emptyMessage = allUsersAreMembers
		? 'All registered users are already members of this project. You can assign tasks to them directly.'
		: isProjectList
			? 'Add a member to this project before assigning a task.'
			: 'No users are registered yet. Each person registers once and can join multiple projects.';

	return (
		<>
			<FormField label={label}>
				<SelectInput
					key={`${revision}-${loading}`}
					name={name}
					required={required}
					defaultValue={defaultValue}
				>
					<option value="">
						{loading
							? 'Loading users…'
							: error
								? 'Users unavailable'
								: options.length === 0
									? emptyLabel
									: required
										? 'Select a user'
										: 'Unassigned'}
					</option>
					{options.map((user) => (
						<option key={user.id} value={user.id}>
							{user.email}
						</option>
					))}
				</SelectInput>
			</FormField>
			{error && <ErrorMessage>{error}</ErrorMessage>}
			{!loading && !error && options.length === 0 && (
				<p className="my-3 text-muted">{emptyMessage}</p>
			)}
		</>
	);
}
