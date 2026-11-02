import { ReactNode, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CurrentProject } from '../../hooks/useCurrentProject';
import { ProjectsState } from '../../hooks/useProjects';
import { useSignedInSession } from '../../hooks/useSession';
import { TaskStatuses } from '../../hooks/useTaskStatuses';
import { Icon } from '../layout/Icon';
import { ModalShell } from '../ModalShell';
import { IconButton } from '../ui/IconButton';
import { AccountSection } from './AccountSection';
import { PreferencesSection } from './PreferencesSection';
import { PrivacySection } from './PrivacySection';
import { ProjectDetailsSection } from './ProjectDetailsSection';
import { ProjectsMembersSection } from './ProjectsMembersSection';
import { SettingsNav, SettingsSection } from './SettingsNav';
import { TaskStatusesSection } from './TaskStatusesSection';
import { UsersRolesSection } from './UsersRolesSection';
import { useProjectPermissions } from '../../hooks/useProjectPermissions';

interface SettingsModalProps {
	projectsState: ProjectsState;
	currentProject: CurrentProject;
	taskStatuses: TaskStatuses;
	onClose: () => void;
}

function ProjectSection(props: SettingsModalProps & { section: SettingsSection }): ReactNode {
	const { section, onClose, taskStatuses } = props;
	const { project, onRefresh } = props.currentProject;
	const navigate = useNavigate();
	const { canManage } = useProjectPermissions(project?.myRole ?? null, project?.status);

	if (!project) return null;

	if (section === 'statuses')
		return (
			<TaskStatusesSection
				projectId={project.id}
				taskStatuses={taskStatuses}
				canManage={canManage}
			/>
		);

	if (section === 'preferences')
		return <PreferencesSection project={project} onSaved={onRefresh} />;

	return (
		<ProjectDetailsSection
			project={project}
			onSaved={onRefresh}
			onDeleted={async () => {
				await props.projectsState.onRefresh();
				onClose();
				void navigate('/');
			}}
		/>
	);
}

/** Opens from the Settings tab or the user menu. It has no route of its own. */
export function SettingsModal(props: SettingsModalProps): ReactNode {
	const { project } = props.currentProject;
	const { actor } = useSignedInSession();
	const [section, setSection] = useState<SettingsSection>(project ? 'details' : 'account');
	const isProjectSection = ['details', 'preferences', 'statuses'].includes(section);

	return (
		<ModalShell
			label="Settings"
			className="relative grid h-190 max-w-295 grid-cols-settings rounded-dialog max-md:flex max-md:flex-col"
			onClose={props.onClose}
		>
			<SettingsNav
				active={section}
				hasProject={Boolean(project)}
				isAdmin={actor.role === 'ADMIN'}
				onSelect={setSection}
			/>
			<div className="min-h-0 flex-1 overflow-auto bg-panel">
				<div className="mx-auto max-w-205 px-12 py-11 max-md:px-4 max-md:py-6">
					{isProjectSection && <ProjectSection {...props} section={section} />}
					{section === 'account' && <AccountSection />}
					{section === 'projects' && (
						<ProjectsMembersSection
							projectsState={props.projectsState}
							currentProjectId={project?.id}
							onClose={props.onClose}
						/>
					)}
					{section === 'privacy' && <PrivacySection />}
					{section === 'users' && <UsersRolesSection />}
				</div>
			</div>
			<span className="absolute top-3.5 right-3.5">
				<IconButton aria-label="Close" onClick={props.onClose}>
					<Icon name="close" />
				</IconButton>
			</span>
		</ModalShell>
	);
}
