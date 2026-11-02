import { FormEvent, ReactNode, useState } from 'react';
import { createInvitation } from '../../api/invitations';
import { useAction } from '../../hooks/useAction';
import { useSignedInSession } from '../../hooks/useSession';
import { isValidEmail } from '../../hooks/useSignUpForm';
import { IssuedInvitation, ProjectRole } from '../../types/models';
import { Modal } from '../Modal';
import { Button } from '../ui/Button';
import { ErrorMessage } from '../ui/ErrorMessage';
import { FormField } from '../ui/FormField';
import { TextInput } from '../ui/TextInput';
import { RoleOptions } from './RoleOptions';

const INVALID_EMAIL = 'Enter a valid email address, like name@example.com.';

interface InviteUserModalProps {
	projectId: string;
	onIssued: (invitation: IssuedInvitation) => Promise<void>;
	onClose: () => void;
}

/** There is no email delivery in v1: creating an invitation produces a link to copy. */
export function InviteUserModal({ projectId, onIssued, onClose }: InviteUserModalProps): ReactNode {
	const { token } = useSignedInSession();
	const action = useAction();
	const [email, setEmail] = useState('');
	const [role, setRole] = useState<ProjectRole>('MEMBER');
	const [formatError, setFormatError] = useState('');
	const error = formatError || action.error;

	function submit(event: FormEvent): void {
		event.preventDefault();
		const isValid = isValidEmail(email);
		setFormatError(isValid ? '' : INVALID_EMAIL);

		if (isValid)
			void action.run(async () =>
				onIssued(await createInvitation(token, projectId, { email, role })),
			);
	}

	return (
		<Modal title="Invite user" onClose={onClose}>
			<form noValidate onSubmit={submit}>
				<FormField label="Email">
					<TextInput
						type="email"
						maxLength={254}
						autoFocus
						value={email}
						onChange={(event) => setEmail(event.target.value)}
					/>
				</FormField>
				<RoleOptions value={role} onChange={setRole} />
				{error && <ErrorMessage>{error}</ErrorMessage>}
				<Button className="mt-4 w-full" type="submit" disabled={action.busy}>
					{action.busy ? 'Creating…' : 'Create invitation link'}
				</Button>
			</form>
		</Modal>
	);
}
