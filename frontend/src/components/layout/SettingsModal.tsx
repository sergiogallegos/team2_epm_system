import { ReactNode } from 'react';
import { request } from '../../api/client';
import { CurrentProject } from '../../hooks/useCurrentProject';
import { useProjectPermissions } from '../../hooks/useProjectPermissions';
import { useSignedInSession } from '../../hooks/useSession';
import { ProjectSummary } from '../../types/models';
import { ActionForm } from '../ActionForm';
import { Modal } from '../Modal';
import { FormField } from '../ui/FormField';
import { SelectInput } from '../ui/SelectInput';
import { TextArea } from '../ui/TextArea';
import { TextInput } from '../ui/TextInput';

interface ProjectDetailsFormProps {
	project: ProjectSummary;
	onSaved: () => Promise<void>;
}

/** Interim project details form, moved here from the old List tab until the Settings phases. */
function ProjectDetailsForm({ project, onSaved }: ProjectDetailsFormProps): ReactNode {
	const { token } = useSignedInSession();

	return (
		<ActionForm
			label="Save project"
			onSave={async (values) => {
				await request(`/projects/${project.id}`, token, 'PATCH', values);
				await onSaved();
			}}
		>
			<FormField label="Name">
				<TextInput name="name" required maxLength={120} defaultValue={project.name} />
			</FormField>
			<FormField label="Description">
				<TextArea name="description" maxLength={2000} defaultValue={project.description} />
			</FormField>
			<FormField label="Due date">
				<TextInput name="dueDate" type="date" defaultValue={project.dueDate ?? ''} />
			</FormField>
			<FormField label="Status">
				<SelectInput name="status" defaultValue={project.status}>
					<option value="ACTIVE">Active</option>
					<option value="COMPLETED">Completed</option>
				</SelectInput>
			</FormField>
		</ActionForm>
	);
}

interface SettingsModalProps {
	currentProject: CurrentProject;
	onClose: () => void;
}

/** The Settings tab opens this modal; its full sections arrive in later phases. */
export function SettingsModal({ currentProject, onClose }: SettingsModalProps): ReactNode {
	const { project, onRefresh } = currentProject;
	const { canManage } = useProjectPermissions(project?.myRole ?? null);

	return (
		<Modal title="Settings" onClose={onClose}>
			{project && canManage ? (
				<ProjectDetailsForm project={project} onSaved={onRefresh} />
			) : (
				<p className="my-3 text-muted">Only Owners and Managers can change project settings.</p>
			)}
		</Modal>
	);
}
