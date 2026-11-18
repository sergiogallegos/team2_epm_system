import { ReactNode, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CurrentProject } from '../../projects/hooks/useCurrentProject';
import { ProjectsState } from '../../projects/hooks/useProjects';
import { useSignedInSession } from '../../../context/useSession';
import { TaskStatuses } from '../../tasks/hooks/useTaskStatuses';
import { Icon } from '../../../components/common/Icon';
import { ModalShell } from '../../../components/common/ModalShell';
import { IconButton } from '../../../components/common/IconButton';
import { AccountSection } from './AccountSection';
import { AppPreferencesSection } from './AppPreferencesSection';
import { PreferencesSection } from './PreferencesSection';
import { PrivacySection } from './PrivacySection';
import { ProjectDetailsSection } from './ProjectDetailsSection';
import { ProjectsMembersSection } from './ProjectsMembersSection';
import { SettingsNav, SettingsSection } from './SettingsNav';
import { TaskStatusesSection } from './statuses/TaskStatusesSection';
import { UsersSection } from './UsersSection';
import { useProjectPermissions } from '../../projects/hooks/useProjectPermissions';

interface SettingsModalProps {
	projectsState: ProjectsState;
	currentProject: CurrentProject;
	taskStatuses: TaskStatuses;
	initialSection?: SettingsSection;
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

interface Sections {
	section: SettingsSection;
	setSection: (section: SettingsSection) => void;
	hasProjectSections: boolean;
	/** The open section is a project one, which only Owners, Managers, and admins can reach. */
	isProjectSection: boolean;
}

/** Members can't change project settings, so they have no project sections and start at Account. */
function useSections({ currentProject, initialSection }: SettingsModalProps): Sections {
	const { project } = currentProject;
	const { canSeeProjectSettings } = useProjectPermissions(project?.myRole ?? null);
	const hasProjectSections = Boolean(project) && canSeeProjectSettings;
	const [section, setSection] = useState<SettingsSection>(
		initialSection ?? (hasProjectSections ? 'details' : 'account'),
	);

	const isProjectSection =
		hasProjectSections && ['details', 'preferences', 'statuses'].includes(section);

	return { section, setSection, hasProjectSections, isProjectSection };
}

/** Opens from the Settings tab or the user menu. It has no route of its own. */
export function SettingsModal(props: SettingsModalProps): ReactNode {
	const { project } = props.currentProject;
	const { actor } = useSignedInSession();
	const { section, setSection, hasProjectSections, isProjectSection } = useSections(props);

	return (
		<ModalShell
			label="Settings"
			className="relative grid h-170 max-h-[calc(100dvh-3rem)] max-w-295 grid-cols-settings rounded-dialog max-md:flex max-md:max-h-full max-md:flex-col"
			onClose={props.onClose}
		>
			<SettingsNav
				active={section}
				hasProject={hasProjectSections}
				isAdmin={actor.isAdmin}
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
					{section === 'appearance' && <AppPreferencesSection />}
					{section === 'privacy' && <PrivacySection />}
					{section === 'users' && <UsersSection />}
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
