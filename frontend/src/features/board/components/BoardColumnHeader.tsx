import { ReactNode } from 'react';
import { TaskStatusDefinition } from '../../../types/models';
import { Icon } from '../../../components/common/Icon';

interface BoardColumnHeaderProps {
	status: TaskStatusDefinition;
	taskCount: number;
	canCreate: boolean;
	onCreate: () => void;
}

export function BoardColumnHeader(props: BoardColumnHeaderProps): ReactNode {
	const { status } = props;

	return (
		<header className="flex flex-none items-center justify-between px-1.5 pt-1 pb-1.5">
			<span className="flex min-w-0 items-center gap-2">
				<span className="size-2 flex-none rounded-full" style={{ backgroundColor: status.color }} />
				<h2 className="truncate text-xs font-bold tracking-wider text-ink-secondary uppercase">
					{status.name}
				</h2>
				<span className="rounded-full bg-disabled px-1.75 text-xs text-muted">
					{props.taskCount}
				</span>
			</span>
			{props.canCreate && (
				<button
					aria-label={`Add task to ${status.name}`}
					title="Add task"
					className="text-subtle hover:text-primary max-md:grid max-md:size-11 max-md:place-items-center"
					onClick={props.onCreate}
				>
					<Icon name="plus" size={16} />
				</button>
			)}
		</header>
	);
}
