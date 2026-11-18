import { ReactNode, useState } from 'react';
import { updateProjectMemberRole } from '../../../services/projects';
import { useAction } from '../../../hooks/useAction';
import { useSignedInSession } from '../../../context/useSession';
import { ProjectMember, ProjectRole } from '../../../types/models';
import { Modal } from '../../../components/common/Modal';
import { Button } from '../../../components/common/Button';
import { ErrorMessage } from '../../../components/common/ErrorMessage';
import { RoleOptions } from './RoleOptions';

interface ChangeRoleModalProps {
	projectId: string;
	member: ProjectMember;
	onChange: () => Promise<void>;
	onClose: () => void;
}

export function ChangeRoleModal(props: ChangeRoleModalProps): ReactNode {
	const { projectId, member, onChange, onClose } = props;
	const { token } = useSignedInSession();
	const action = useAction();
	const [role, setRole] = useState<ProjectRole>(member.projectRole);

	function save(): void {
		void action.run(async () => {
			await updateProjectMemberRole(token, projectId, member.id, role);
			await onChange();
			onClose();
		});
	}

	return (
		<Modal title={`Change project role for ${member.fullName}`} onClose={onClose}>
			<RoleOptions value={role} onChange={setRole} />
			{action.error && <ErrorMessage>{action.error}</ErrorMessage>}
			<div className="mt-4 flex justify-end gap-2.5">
				<Button variant="secondary" onClick={onClose}>
					Cancel
				</Button>
				<Button disabled={action.busy || role === member.projectRole} onClick={save}>
					Save role
				</Button>
			</div>
		</Modal>
	);
}
