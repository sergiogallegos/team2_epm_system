import { ReactNode } from 'react';
import { getProjectColorClass, getProjectKey } from '../../types/display';
import { Project } from '../../types/models';
import { cx } from '../ui/cx';

interface ProjectAvatarProps {
	project: Project;
}

export function ProjectAvatar({ project }: ProjectAvatarProps): ReactNode {
	return (
		<span
			className={cx(
				'grid size-7 flex-none place-items-center rounded-control text-micro font-bold text-white',
				getProjectColorClass(project.id),
			)}
		>
			{getProjectKey(project.name)}
		</span>
	);
}
