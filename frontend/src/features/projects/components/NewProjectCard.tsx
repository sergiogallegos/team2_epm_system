import { ReactNode } from 'react';
import { useShellActions } from '../../../context/useShellActions';
import { cx } from '../../../utils/cx';

interface NewProjectCardProps {
	isCollapsed: boolean;
}

export function NewProjectCard({ isCollapsed }: NewProjectCardProps): ReactNode {
	const { onNewProject } = useShellActions();

	return (
		<button
			className={cx(
				'flex items-center gap-2.5 rounded-input border border-dashed text-left text-subtle hover:border-primary-border hover:text-primary max-md:min-h-11',
				isCollapsed ? 'border-transparent p-1' : 'w-full border-line-dashed px-2.5 py-2.25',
			)}
			aria-label="New project"
			onClick={onNewProject}
		>
			<span className="grid size-7 flex-none place-items-center rounded-control border border-line">
				+
			</span>
			{!isCollapsed && 'New project'}
		</button>
	);
}
