import { ReactNode } from 'react';
import { useBoardDrag } from '../hooks/useBoardDrag';
import { TaskMove } from '../../tasks/hooks/useTaskMove';
import { ProjectMember, Task, TaskStatusDefinition } from '../../../types/models';
import { getBoardColumns } from '../taskBoard';
import { cx } from '../../../utils/cx';
import { BoardColumnView } from './BoardColumnView';

interface BoardColumnsProps {
	tasks: Task[];
	statuses: TaskStatusDefinition[];
	members: ProjectMember[];
	canEditTasks: boolean;
	canMove: (task: Task) => boolean;
	move: TaskMove;
	creatingIn: string | null;
	onCreatingIn: (statusId: string | null) => void;
	onCreate: (title: string, statusId: string) => Promise<void>;
	onOpenTask: (taskId: string) => void;
}

/** Scrolls sideways when needed. On a phone each column fills the view and snaps into place. */
export function BoardColumns(props: BoardColumnsProps): ReactNode {
	const { tasks, members, canEditTasks, canMove, move, onCreatingIn } = props;
	const drag = useBoardDrag((taskId, columnId) => {
		const task = tasks.find((item) => item.id === taskId);

		if (task) move.onMove(task, columnId);
	});

	return (
		<div
			data-board-scroller
			className={cx(
				'grid min-h-0 flex-1 auto-cols-[minmax(260px,1fr)] grid-flow-col gap-4 overflow-x-auto max-md:auto-cols-[calc(100%-24px)] max-md:gap-3',
				!drag.draggingTaskId && 'max-md:snap-x max-md:snap-mandatory',
			)}
		>
			{getBoardColumns(props.statuses, tasks).map((column) => (
				<BoardColumnView
					key={column.status.id}
					{...{ column, members, canEditTasks, canMove, drag }}
					isCreating={props.creatingIn === column.status.id}
					onToggleCreating={(isOn) => onCreatingIn(isOn ? column.status.id : null)}
					onCreate={(title) => props.onCreate(title, column.status.id)}
					onOpenTask={props.onOpenTask}
				/>
			))}
		</div>
	);
}
