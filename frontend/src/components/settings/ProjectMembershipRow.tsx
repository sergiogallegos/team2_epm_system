import { ReactNode, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { leaveProject } from '../../api/projects';
import { useAction } from '../../hooks/useAction';
import { useSignedInSession } from '../../hooks/useSession';
import { ProjectSummary } from '../../types/models';
import { RoleBadge } from '../members/RoleBadge';
import { Button } from '../ui/Button';
import { ErrorMessage } from '../ui/ErrorMessage';

interface ProjectMembershipRowProps {
	project: ProjectSummary;
	isCurrent: boolean;
	onLeft: () => Promise<void>;
	onClose: () => void;
}

function getLeaveLock(project: ProjectSummary): string | null {
	if (project.myRole === 'OWNER') return "Owners can't leave.";

	return project.status === 'COMPLETED' ? 'Completed projects are read-only.' : null;
}

interface LeaveConfirmProps {
	projectName: string;
	isBusy: boolean;
	onStay: () => void;
	onLeave: () => void;
}

function LeaveConfirm({ projectName, isBusy, onStay, onLeave }: LeaveConfirmProps): ReactNode {
	return (
		<span className="flex w-full flex-wrap items-center justify-end gap-2.5">
			<span className="text-caption">
				Leave {projectName}? Tasks assigned to you will become unassigned.
			</span>
			<Button size="small" variant="secondary" onClick={onStay}>
				Stay
			</Button>
			<Button size="small" variant="danger" disabled={isBusy} onClick={onLeave}>
				Leave project
			</Button>
		</span>
	);
}

interface LeaveControlProps {
	project: ProjectSummary;
	isBusy: boolean;
	onLeave: () => void;
}

function LeaveControl({ project, isBusy, onLeave }: LeaveControlProps): ReactNode {
	const [isConfirming, setIsConfirming] = useState(false);
	const lock = getLeaveLock(project);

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
				<LeaveConfirm
					projectName={project.name}
					isBusy={isBusy}
					onStay={() => setIsConfirming(false)}
					onLeave={onLeave}
				/>
			)}
		</>
	);
}

/** Contract 62, the only way to remove yourself from a project. */
export function ProjectMembershipRow(props: ProjectMembershipRowProps): ReactNode {
	const { project, isCurrent, onLeft, onClose } = props;
	const { token } = useSignedInSession();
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
			{(project.myRole === 'OWNER' || project.myRole === 'MANAGER') && (
				<Link
					className="text-caption text-primary underline max-md:inline-flex max-md:min-h-11 max-md:items-center"
					to={`/projects/${project.id}/team`}
					onClick={onClose}
				>
					Manage members
				</Link>
			)}
			<LeaveControl project={project} isBusy={action.busy} onLeave={() => void action.run(leave)} />
			{action.error && <ErrorMessage>{action.error}</ErrorMessage>}
		</li>
	);
}
