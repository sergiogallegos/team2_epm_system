import { ReactNode } from 'react';
import { updateProject } from '../../api/projects';
import { useAction } from '../../hooks/useAction';
import { useProjectPermissions } from '../../hooks/useProjectPermissions';
import { useSignedInSession } from '../../hooks/useSession';
import { ProjectSummary } from '../../types/models';
import { Button } from '../ui/Button';
import { ErrorMessage } from '../ui/ErrorMessage';
import { Icon } from './Icon';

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
