import { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { createProject } from '../../api/projects';
import { useSignedInSession } from '../../hooks/useSession';
import { ActionForm } from '../ActionForm';
import { Modal } from '../Modal';
import { FormField } from '../ui/FormField';
import { TextArea } from '../ui/TextArea';
import { TextInput } from '../ui/TextInput';

interface NewProjectModalProps {
	onClose: () => void;
	onCreated: () => Promise<void>;
}

/** A new project opens straight away on its List tab. */
export function NewProjectModal({ onClose, onCreated }: NewProjectModalProps): ReactNode {
	const { token } = useSignedInSession();
	const navigate = useNavigate();

	return (
		<Modal title="New project" onClose={onClose}>
			<ActionForm
				label="Create project"
				onSave={async (values) => {
					const project = await createProject(token, values);
					await onCreated();
					onClose();
					void navigate(`/projects/${project.id}/list`);
				}}
			>
				<FormField label="Name">
					<TextInput name="name" required maxLength={120} />
				</FormField>
				<FormField label="Description">
					<TextArea name="description" maxLength={2000} />
				</FormField>
				<FormField label="Due date (optional)">
					<TextInput name="dueDate" type="date" />
				</FormField>
			</ActionForm>
		</Modal>
	);
}
