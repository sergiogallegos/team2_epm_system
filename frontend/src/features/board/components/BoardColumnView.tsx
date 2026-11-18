import { useProjectOutlet } from '../../../hooks/useProjectOutlet';
import { ReactNode } from 'react';
import { BoardDrag } from '../hooks/useBoardDrag';
import { ProjectMember, Task } from '../../../types/models';
import { BoardColumn } from '../taskBoard';
import { Icon } from '../../../components/common/Icon';
import { cx } from '../../../utils/cx';
import { BoardCard } from './BoardCard';
import { BoardColumnHeader } from './BoardColumnHeader';
import { BoardCreateCard } from './BoardCreateCard';

interface BoardColumnViewProps {
	column: BoardColumn;
	members: ProjectMember[];
	canEditTasks: boolean;
	canMove: (task: Task) => boolean;
	drag: BoardDrag;
	isCreating: boolean;
	onToggleCreating: (isCreating: boolean) => void;
	onCreate: (title: string) => Promise<void>;
	onOpenTask: (taskId: string) => void;
}

function BoardColumnEmpty(): ReactNode {
	return (
		<div className="flex-none rounded-input border-[1.5px] border-dashed border-line-strong p-4.5 text-center text-caption text-subtle">
			<p className="font-medium text-muted">Nothing here yet</p>
			<p>Drop tasks here.</p>
		</div>
	);
}

function BoardColumnCards(props: BoardColumnViewProps): ReactNode {
	const { column, drag, members } = props;
	const { project } = useProjectOutlet();

	return column.tasks.map((task) => (
		<BoardCard
			key={task.id}
			task={task}
			assigneeName={members.find((member) => member.id === task.assigneeId)?.fullName ?? null}
			color={project.progressColor ?? column.status.color}
			canMove={props.canMove(task)}
			isDragging={drag.draggingTaskId === task.id}
			onPointerDown={(event) => drag.onPointerDown(event, task.id)}
			onOpen={() => {
				if (!drag.wasJustDragged()) props.onOpenTask(task.id);
			}}
		/>
	));
}

/** A turned-off status accepts no drops or new tasks, because the server would refuse them. */
export function BoardColumnView(props: BoardColumnViewProps): ReactNode {
	const { column, drag, isCreating, onToggleCreating } = props;
	const { status, tasks } = column;
	const canCreate = props.canEditTasks && status.isActive;

	return (
		<section
			aria-label={status.name}
			data-column-id={status.isActive ? status.id : undefined}
			className={cx(
				'flex min-h-0 snap-start flex-col gap-2 overflow-auto rounded-[10px] border-[1.5px] p-2.5 transition-colors',
				drag.overColumnId === status.id
					? 'border-dashed border-primary bg-primary-tint'
					: 'border-progress-track bg-surface',
			)}
		>
			<BoardColumnHeader
				{...{ status, canCreate }}
				taskCount={tasks.length}
				onCreate={() => onToggleCreating(true)}
			/>
			{isCreating && (
				<BoardCreateCard onClose={() => onToggleCreating(false)} onCreate={props.onCreate} />
			)}
			<BoardColumnCards {...props} />
			{tasks.length === 0 && !isCreating && <BoardColumnEmpty />}
			{canCreate && (
				<button
					className="flex flex-none items-center gap-1.5 rounded-control px-1.5 py-2 font-medium text-muted hover:bg-progress-track hover:text-primary max-md:min-h-11"
					onClick={() => onToggleCreating(true)}
				>
					<Icon name="plus" size={16} />
					Create task
				</button>
			)}
		</section>
	);
}
