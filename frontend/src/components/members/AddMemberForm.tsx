import { ReactNode } from 'react';
import { addProjectMember } from '../../api/projects';
import { useSignedInSession } from '../../hooks/useSession';
import { ActionForm } from '../ActionForm';
import { UserSelect } from '../UserSelect';
import { FormField } from '../ui/FormField';
import { SelectInput } from '../ui/SelectInput';
import { TextInput } from '../ui/TextInput';

interface AddMemberFormProps {
	projectId: string;
	memberIds: string[];
	revision: number;
	onAdded: () => Promise<void>;
}

/** The user directory is limited to global management roles; everyone else adds by email. */
export function AddMemberForm(props: AddMemberFormProps): ReactNode {
	const { actor, token } = useSignedInSession();

	return (
		<ActionForm
			label="Add member"
			reset
			onSave={async (values) => {
				await addProjectMember(token, props.projectId, values);
				await props.onAdded();
			}}
		>
			{actor.role === 'TEAM_MEMBER' ? (
				<FormField label="Email of a registered user">
					<TextInput name="email" type="email" required maxLength={254} />
				</FormField>
			) : (
				<UserSelect
					token={token}
					label="New member"
					revision={props.revision}
					excludeIds={props.memberIds}
				/>
			)}
			<FormField label="Project role">
				<SelectInput name="role" defaultValue="MEMBER">
					<option value="MEMBER">Member</option>
					<option value="MANAGER">Manager</option>
				</SelectInput>
			</FormField>
		</ActionForm>
	);
}
