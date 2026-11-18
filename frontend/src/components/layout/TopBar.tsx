import { ReactNode } from 'react';
import { Project } from '../../types/models';
import { IconButton } from '../common/IconButton';
import { Brand } from './Brand';
import { Icon } from '../common/Icon';
import { ProjectAvatar } from '../common/ProjectAvatar';
import { ProjectTabs } from './ProjectTabs';

interface TopBarProps {
	project: Project | undefined;
	isSettingsOpen: boolean;
	onToggleDrawer: () => void;
}

/** The brand is always shown; the project name and tabs need an open project. */
export function TopBar(props: TopBarProps): ReactNode {
	const { project } = props;

	return (
		<header className="grid grid-cols-topbar items-center border-b border-line bg-card pr-5 pl-4 max-lg:grid-cols-topbar-compact max-lg:gap-3 max-md:px-2">
			<div className="flex items-center gap-2.5">
				<IconButton
					className="lg:hidden"
					aria-label="Toggle projects"
					onClick={props.onToggleDrawer}
				>
					<Icon name="menu" />
				</IconButton>
				<Brand />
			</div>
			<div className="flex min-w-0 items-center gap-4 max-lg:justify-center">
				{project && (
					<>
						<div className="flex items-center gap-2.5 border-r border-line pr-4 text-title font-bold whitespace-nowrap max-lg:hidden">
							<ProjectAvatar project={project} />
							<span>{project.name}</span>
						</div>
						<ProjectTabs projectId={project.id} isSettingsOpen={props.isSettingsOpen} />
					</>
				)}
			</div>
			{/* Keeps the tabs centered; the account menu is at the bottom of the sidebar. */}
			<div />
		</header>
	);
}
