import { ReactNode } from 'react';
import { updateProject } from '../../services/projects';
import { useAction } from '../../hooks/useAction';
import { useProjectPermissions } from '../../features/projects/hooks/useProjectPermissions';
import { useSignedInSession } from '../../context/useSession';
import { ProjectSummary } from '../../types/models';
import { Button } from '../common/Button';
import { ErrorMessage } from '../common/ErrorMessage';
import { Icon } from '../common/Icon';

interface ReadOnlyBannerProps {
	project: ProjectSummary;
	onReopened: () => Promise<void>;
}

/** Shown on every tab of a Completed project. Reopening is the one change it allows. */
export function ReadOnlyBanner({ project, onReopened }: ReadOnlyBannerProps): ReactNode {
	const { token } = useSignedInSession();
	const { isReadOnly, canReopen } = useProjectPermissions(project.myRole, project.status);
	const action = useAction();

	if (!isReadOnly) return null;

	return (
		<div
			role="status"
			className="flex flex-wrap items-center gap-3 border-b border-primary-border bg-primary-tint px-8 py-2.5 text-caption text-primary-hover max-md:px-4"
		>
			<Icon name="lock" size={14} />
			<span className="flex-1">
				This project is completed and read-only.
				{!canReopen && ' An Owner or Manager can set it back to Active.'}
			</span>
			{action.error && <ErrorMessage>{action.error}</ErrorMessage>}
			{canReopen && (
				<Button
					size="small"
					variant="secondary"
					disabled={action.busy}
					onClick={() =>
						void action.run(async () => {
							await updateProject(token, project.id, { status: 'ACTIVE' });
							await onReopened();
						})
					}
				>
					Set back to Active
				</Button>
			)}
		</div>
	);
}
