import { ReactNode, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { leaveProject } from '../../../services/projects';
import { useAction } from '../../../hooks/useAction';
import {
	ProjectPermissions,
	useProjectPermissions,
} from '../../projects/hooks/useProjectPermissions';
import { useSignedInSession } from '../../../context/useSession';
import { ProjectSummary } from '../../../types/models';
import { RoleBadge } from '../../../components/common/RoleBadge';
import { Button } from '../../../components/common/Button';
import { ConfirmPrompt } from '../../../components/common/ConfirmPrompt';
import { ErrorMessage } from '../../../components/common/ErrorMessage';

interface ProjectMembershipRowProps {
	project: ProjectSummary;
	isCurrent: boolean;
	onLeft: () => Promise<void>;
	onClose: () => void;
}

const LEAVE_BLOCK_TEXT: Record<NonNullable<ProjectPermissions['leaveBlock']>, string> = {
	OWNER: "Owners can't leave.",
	READ_ONLY: 'Completed projects are read-only.',
};

interface LeaveControlProps {
	project: ProjectSummary;
	leaveBlock: ProjectPermissions['leaveBlock'];
	isBusy: boolean;
	onLeave: () => void;
}

function LeaveControl({ project, leaveBlock, isBusy, onLeave }: LeaveControlProps): ReactNode {
	const [isConfirming, setIsConfirming] = useState(false);
	const lock = leaveBlock && LEAVE_BLOCK_TEXT[leaveBlock];

	return (
		<>
			{lock && <span className="text-caption text-muted">{lock}</span>}
			<Button
				size="small"
				variant="secondary"
				disabled={Boolean(lock)}
				onClick={() => setIsConfirming(true)}
			>
				Leave
			</Button>
			{isConfirming && (
				<ConfirmPrompt
					className="w-full justify-end"
					message={`Leave ${project.name}? Tasks assigned to you will become unassigned.`}
					keepLabel="Stay"
					confirmLabel="Leave project"
					confirmVariant="danger"
					size="small"
					isBusy={isBusy}
					onKeep={() => setIsConfirming(false)}
					onConfirm={onLeave}
				/>
			)}
		</>
	);
}

/** Contract 62, the only way to remove yourself from a project. */
export function ProjectMembershipRow(props: ProjectMembershipRowProps): ReactNode {
	const { project, isCurrent, onLeft, onClose } = props;
	const { token } = useSignedInSession();
	const { holdsManagerRole, leaveBlock } = useProjectPermissions(project.myRole, project.status);
	const navigate = useNavigate();
	const action = useAction();
	const leave = async (): Promise<void> => {
		await leaveProject(token, project.id);
		await onLeft();

		if (isCurrent) {
			onClose();
			void navigate('/');
		}
	};

	return (
		<li className="flex flex-wrap items-center gap-3 border-t border-line-row px-5 py-3 first:border-t-0">
			<span className="min-w-0 flex-1 truncate font-medium max-md:basis-full">{project.name}</span>
			{project.myRole && <RoleBadge role={project.myRole} />}
			{holdsManagerRole && (
				<Link
					className="text-caption text-primary underline max-md:inline-flex max-md:min-h-11 max-md:items-center"
					to={`/projects/${project.id}/team`}
					onClick={onClose}
				>
					Manage members
				</Link>
			)}
			<LeaveControl
				project={project}
				leaveBlock={leaveBlock}
				isBusy={action.busy}
				onLeave={() => void action.run(leave)}
			/>
			{action.error && <ErrorMessage>{action.error}</ErrorMessage>}
		</li>
	);
}
