import { ReactNode } from 'react';
import { removeProjectMember } from '../../../services/projects';
import { useAction } from '../../../hooks/useAction';
import { useSignedInSession } from '../../../context/useSession';
import { ProjectMember } from '../../../types/models';
import { formatRemovalWarning } from '../team';
import { Modal } from '../../../components/common/Modal';
import { Button } from '../../../components/common/Button';
import { ErrorMessage } from '../../../components/common/ErrorMessage';

interface RemoveMemberModalProps {
	projectId: string;
	projectName: string;
	member: ProjectMember;
	openTasks: number;
	onChange: () => Promise<void>;
	onClose: () => void;
}

export function RemoveMemberModal(props: RemoveMemberModalProps): ReactNode {
	const { projectId, projectName, member, openTasks, onChange, onClose } = props;
	const { token } = useSignedInSession();
	const action = useAction();

	function remove(): void {
		void action.run(async () => {
			await removeProjectMember(token, projectId, member.id);
			await onChange();
			onClose();
		});
	}

	return (
		<Modal title={`Remove ${member.fullName}?`} onClose={onClose}>
			<p className="my-2 text-ink-secondary">{formatRemovalWarning(projectName, openTasks)}</p>
			{action.error && <ErrorMessage>{action.error}</ErrorMessage>}
			<div className="mt-4 flex justify-end gap-2.5">
				<Button variant="secondary" onClick={onClose}>
					Keep member
				</Button>
				<Button variant="danger" disabled={action.busy} onClick={remove}>
					Remove from project
				</Button>
			</div>
		</Modal>
	);
}
