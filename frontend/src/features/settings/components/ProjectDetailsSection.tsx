import { ReactNode, useState } from 'react';
import { ProjectChanges, updateProject } from '../../../services/projects';
import { useAction } from '../../../hooks/useAction';
import { useProjectPermissions } from '../../projects/hooks/useProjectPermissions';
import { useSignedInSession } from '../../../context/useSession';
import { ProjectSummary } from '../../../types/models';
import { ErrorMessage } from '../../../components/common/ErrorMessage';
import { FormField } from '../../../components/common/FormField';
import { Select } from '../../../components/common/Select';
import { TextArea } from '../../../components/common/TextArea';
import { TextInput } from '../../../components/common/TextInput';
import { DeleteProjectCard } from './DeleteProjectCard';
import { SettingsHeading } from './SettingsHeading';

const COUNTER_CLASS = 'block text-right text-xs font-normal text-muted';
const NAME_LIMIT = 120;
const DESCRIPTION_LIMIT = 2000;

interface ProjectSave {
	error: string;
	onSave: (changes: ProjectChanges) => void;
}

function useProjectSave(project: ProjectSummary, onSaved: () => Promise<void>): ProjectSave {
	const { token } = useSignedInSession();
	const action = useAction();

	return {
		error: action.error,
		onSave: (changes) => {
			void action.run(async () => {
				await updateProject(token, project.id, changes);
				await onSaved();
			});
		},
	};
}

interface FieldProps {
	project: ProjectSummary;
	isLocked: boolean;
	onSave: (changes: ProjectChanges) => void;
}

function NameField({ project, isLocked, onSave }: FieldProps): ReactNode {
	const [name, setName] = useState(project.name);
	const isEmpty = name.trim() === '';

	return (
		<>
			<FormField label="Name">
				<TextInput
					disabled={isLocked}
					maxLength={NAME_LIMIT}
					value={name}
					onChange={(event) => setName(event.target.value)}
					onBlur={() => !isEmpty && name !== project.name && onSave({ name })}
				/>
				<span className={COUNTER_CLASS}>
					{name.length}/{NAME_LIMIT}
				</span>
			</FormField>
			{isEmpty && <ErrorMessage>A project needs a name.</ErrorMessage>}
		</>
	);
}

function DescriptionField({ project, isLocked, onSave }: FieldProps): ReactNode {
	const [description, setDescription] = useState(project.description);

	return (
		<FormField label="Description">
			<TextArea
				disabled={isLocked}
				maxLength={DESCRIPTION_LIMIT}
				value={description}
				onChange={(event) => setDescription(event.target.value)}
				onBlur={() => description !== project.description && onSave({ description })}
			/>
			<span className={COUNTER_CLASS}>
				{description.length}/{DESCRIPTION_LIMIT}
			</span>
		</FormField>
	);
}

function DueDateField({ project, isLocked, onSave }: FieldProps): ReactNode {
	return (
		<FormField label="Due date (optional)">
			<span className="flex items-center gap-2.5">
				<TextInput
					type="date"
					disabled={isLocked}
					value={project.dueDate ?? ''}
					onChange={(event) => onSave({ dueDate: event.target.value || null })}
				/>
				<button
					type="button"
					className="text-primary disabled:text-faint max-md:min-h-11"
					disabled={isLocked || !project.dueDate}
					onClick={() => onSave({ dueDate: null })}
				>
					Clear
				</button>
			</span>
		</FormField>
	);
}

/** Separate because it is the one field that stays editable on a Completed project. */
function StatusField({ project, isLocked, onSave }: FieldProps): ReactNode {
	return (
		<>
			<FormField label="Status">
				<Select
					disabled={isLocked}
					value={project.status}
					onChange={(event) => onSave({ status: event.target.value })}
				>
					<option value="ACTIVE">Active</option>
					<option value="COMPLETED">Completed</option>
				</Select>
			</FormField>
			<p className="-mt-2 mb-2 text-caption text-muted">
				Completed projects are read-only until set back to Active.
			</p>
		</>
	);
}

interface ProjectDetailsSectionProps {
	project: ProjectSummary;
	onSaved: () => Promise<void>;
	onDeleted: () => Promise<void>;
}

/** Saves each field as it is finished. On a Completed project only the status can change. */
export function ProjectDetailsSection(props: ProjectDetailsSectionProps): ReactNode {
	const { project, onSaved, onDeleted } = props;
	const { canManage, canReopen, isReadOnly } = useProjectPermissions(
		project.myRole,
		project.status,
	);
	const { error, onSave } = useProjectSave(project, onSaved);
	const fieldProps = { project, isLocked: !canManage, onSave };

	return (
		<div className="flex flex-col gap-5">
			<SettingsHeading
				title="Project details"
				text="Name, description, status and due date for this project. Everyone on the project sees them."
			/>
			{!canReopen && (
				<p className="text-caption text-muted">
					Only Owners and Managers can change project details.
				</p>
			)}
			<section className="rounded-card border border-line bg-card px-6 py-3">
				<NameField {...fieldProps} />
				<DescriptionField {...fieldProps} />
				<StatusField {...fieldProps} isLocked={!canReopen} />
				<DueDateField {...fieldProps} />
				{error && <ErrorMessage>{error}</ErrorMessage>}
			</section>
			<DeleteProjectCard project={project} isReadOnly={isReadOnly} onDeleted={onDeleted} />
		</div>
	);
}
