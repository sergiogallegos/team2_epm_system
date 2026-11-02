import { ReactNode } from 'react';
import { ProjectSummary } from '../../types/models';
import { FormField } from '../ui/FormField';
import { Select } from '../ui/Select';
import { TextArea } from '../ui/TextArea';
import { TextInput } from '../ui/TextInput';

interface ProjectDetailsFieldsProps {
	project: ProjectSummary;
}

export function ProjectDetailsFields({ project }: ProjectDetailsFieldsProps): ReactNode {
	return (
		<>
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
				<Select name="status" defaultValue={project.status}>
					<option value="ACTIVE">Active</option>
					<option value="COMPLETED">Completed</option>
				</Select>
			</FormField>
		</>
	);
}
