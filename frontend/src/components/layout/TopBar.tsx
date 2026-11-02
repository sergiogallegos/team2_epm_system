import { ReactNode } from 'react';
import { Project } from '../../types/models';
import { IconButton } from '../ui/IconButton';
import { Brand } from './Brand';
import { Icon } from './Icon';
import { ProjectAvatar } from './ProjectAvatar';
import { ProjectTabs } from './ProjectTabs';
import { UserMenu } from './UserMenu';

interface TopBarProps {
	project: Project | undefined;
	isSettingsOpen: boolean;
	onOpenSettings: () => void;
	onToggleDrawer: () => void;
}

/** Brand and account are always shown; the project name and tabs need an open project. */
export function TopBar(props: TopBarProps): ReactNode {
	const { project } = props;

	return (
		<header className="grid grid-cols-topbar items-center border-b border-line bg-white pr-5 pl-4 max-lg:grid-cols-topbar-compact max-lg:gap-3 max-md:px-2">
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
						<ProjectTabs
							projectId={project.id}
							isSettingsOpen={props.isSettingsOpen}
							onOpenSettings={props.onOpenSettings}
						/>
					</>
				)}
			</div>
			<div className="flex items-center justify-end gap-4">
				<UserMenu onOpenSettings={props.onOpenSettings} />
			</div>
		</header>
	);
}
