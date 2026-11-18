import { ReactNode, useState } from 'react';
import { IssuedInvitation } from '../../../types/models';
import { getInviteLink } from '../team';
import { Modal } from '../../../components/common/Modal';
import { Button } from '../../../components/common/Button';
import { ErrorMessage } from '../../../components/common/ErrorMessage';
import { TextInput } from '../../../components/common/TextInput';

interface InviteLinkModalProps {
	invitation: IssuedInvitation;
	onClose: () => void;
}

/** Only a hash is stored, so this is the one time the link can be shown. */
export function InviteLinkModal({ invitation, onClose }: InviteLinkModalProps): ReactNode {
	const link = getInviteLink(invitation.token);
	const [isCopied, setIsCopied] = useState(false);
	const [copyError, setCopyError] = useState('');

	function copy(): void {
		// The clipboard needs a secure context, so the field below stays selectable as a fallback.
		const written = navigator.clipboard?.writeText(link) ?? Promise.reject(new Error());
		written
			.then(() => {
				setIsCopied(true);
				setCopyError('');
			})
			.catch(() => setCopyError("Couldn't copy automatically. Select the link and copy it."));
	}

	return (
		<Modal title="Invitation link" onClose={onClose}>
			<p className="my-2 text-ink-secondary">
				Send this link to <strong className="wrap-anywhere">{invitation.email}</strong>. It works
				only for that email and expires in 7 days. It won&apos;t be shown again, but you can
				regenerate it.
			</p>
			<TextInput
				aria-label="Invitation link"
				readOnly
				value={link}
				onFocus={(event) => event.target.select()}
			/>
			{copyError && <ErrorMessage>{copyError}</ErrorMessage>}
			<div className="mt-4 flex justify-end gap-2.5">
				<Button variant="secondary" onClick={onClose}>
					Done
				</Button>
				<Button onClick={copy}>{isCopied ? 'Copied' : 'Copy link'}</Button>
			</div>
		</Modal>
	);
}
