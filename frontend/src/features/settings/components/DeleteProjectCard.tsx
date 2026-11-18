import { ReactNode, useState } from 'react';
import { deleteProject } from '../../../services/projects';
import { useAction } from '../../../hooks/useAction';
import { useProjectPermissions } from '../../projects/hooks/useProjectPermissions';
import { useSignedInSession } from '../../../context/useSession';
import { ProjectSummary } from '../../../types/models';
import { Button } from '../../../components/common/Button';
import { ErrorMessage } from '../../../components/common/ErrorMessage';
import { FormField } from '../../../components/common/FormField';
import { TextInput } from '../../../components/common/TextInput';

interface DeleteProjectCardProps {
	project: ProjectSummary;
	isReadOnly: boolean;
	onDeleted: () => Promise<void>;
}

function getLockReason(canOwn: boolean, isReadOnly: boolean): string | null {
	if (!canOwn) return 'Only the Owner can delete this project.';

	return isReadOnly ? 'Set the project back to Active to delete it.' : null;
}

/** Irreversible, so the exact project name must be typed first. */
export function DeleteProjectCard(props: DeleteProjectCardProps): ReactNode {
	const { project, isReadOnly, onDeleted } = props;
	const { token } = useSignedInSession();
	const { canOwn } = useProjectPermissions(project.myRole, project.status);
	const action = useAction();
	const [typedName, setTypedName] = useState('');
	const lockReason = getLockReason(canOwn, isReadOnly);
	const remove = async (): Promise<void> => {
		await deleteProject(token, project.id);
		await onDeleted();
	};

	return (
		<section className="rounded-card border border-danger-border bg-card px-6 py-4">
			<h3 className="font-bold text-danger">Delete project</h3>
			<p className="my-1.5 text-caption text-ink-secondary">
				Permanently deletes {project.name} with all its tasks and history. This can&apos;t be
				undone.
			</p>
			{lockReason && <p className="text-caption text-muted">{lockReason}</p>}
			<FormField label={`Type "${project.name}" to confirm`}>
				<TextInput
					disabled={Boolean(lockReason)}
					autoComplete="off"
					value={typedName}
					onChange={(event) => setTypedName(event.target.value)}
				/>
			</FormField>
			{action.error && <ErrorMessage>{action.error}</ErrorMessage>}
			<Button
				variant="danger"
				disabled={Boolean(lockReason) || typedName !== project.name || action.busy}
				onClick={() => void action.run(remove)}
			>
				Delete project
			</Button>
		</section>
	);
}
