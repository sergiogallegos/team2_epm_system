import { ReactNode, useState } from 'react';
import { CurrentProject } from '../../hooks/useCurrentProject';
import { useProjectPermissions } from '../../hooks/useProjectPermissions';
import { TaskStatuses } from '../../hooks/useTaskStatuses';
import { Icon } from '../layout/Icon';
import { ModalShell } from '../ModalShell';
import { IconButton } from '../ui/IconButton';
import { ProjectDetailsSection } from './ProjectDetailsSection';
import { SettingsNav, SettingsSection } from './SettingsNav';
import { TaskStatusesSection } from './TaskStatusesSection';

interface SettingsModalProps {
	currentProject: CurrentProject;
	taskStatuses: TaskStatuses;
	onClose: () => void;
}

/** The Settings tab opens this modal. It has no route of its own. */
export function SettingsModal(props: SettingsModalProps): ReactNode {
	const { project, onRefresh } = props.currentProject;
	const { canManage } = useProjectPermissions(project?.myRole ?? null);
	const [section, setSection] = useState<SettingsSection>('details');

	if (!project) return null;

	return (
		<ModalShell
			label="Settings"
			className="relative grid h-190 max-w-295 grid-cols-settings rounded-dialog max-md:flex max-md:flex-col"
			onClose={props.onClose}
		>
			<SettingsNav active={section} onSelect={setSection} />
			<div className="min-h-0 overflow-auto bg-panel">
				<div className="mx-auto max-w-205 px-12 py-11 max-md:px-4 max-md:py-6">
					{section === 'details' ? (
						<ProjectDetailsSection project={project} canManage={canManage} onSaved={onRefresh} />
					) : (
						<TaskStatusesSection
							projectId={project.id}
							taskStatuses={props.taskStatuses}
							canManage={canManage}
						/>
					)}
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
