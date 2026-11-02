import { ReactNode } from 'react';
import { request } from '../../api/client';
import { useSignedInSession } from '../../hooks/useSession';
import { ProjectSummary } from '../../types/models';
import { ActionForm } from '../ActionForm';
import { ProjectDetailsFields } from './ProjectDetailsFields';
import { SettingsHeading } from './SettingsHeading';

interface ProjectDetailsSectionProps {
	project: ProjectSummary;
	canManage: boolean;
	onSaved: () => Promise<void>;
}

/** Interim form with a Save button; the autosaving version arrives with the remaining Settings. */
export function ProjectDetailsSection(props: ProjectDetailsSectionProps): ReactNode {
	const { project, canManage } = props;
	const { token } = useSignedInSession();

	return (
		<div className="flex flex-col gap-5">
			<SettingsHeading
				title="Project details"
				text="Name, description, status and due date for this project. Everyone on the project sees them."
			/>
			{!canManage && (
				<p className="text-caption text-muted">
					Only Owners and Managers can change project details.
				</p>
			)}
			<fieldset
				className="rounded-card border border-line bg-white px-6 py-3"
				disabled={!canManage}
			>
				<ActionForm
					label="Save project"
					onSave={async (values) => {
						await request(`/projects/${project.id}`, token, 'PATCH', values);
						await props.onSaved();
					}}
				>
					<ProjectDetailsFields project={project} />
				</ActionForm>
			</fieldset>
		</div>
	);
}
