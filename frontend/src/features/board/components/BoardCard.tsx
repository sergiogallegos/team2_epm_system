import { PointerEvent, ReactNode } from 'react';
import { Task } from '../../../types/models';
import { AssigneeAvatar } from '../../../components/common/AssigneeAvatar';
import { cx } from '../../../utils/cx';
import { BoardCardMeta } from './BoardCardMeta';

interface BoardCardProps {
	task: Task;
	assigneeName: string | null;
	color: string;
	canMove: boolean;
	isDragging: boolean;
	onPointerDown: (event: PointerEvent<HTMLElement>) => void;
	onOpen: () => void;
}

/** Progress is the status-colored bottom border, as long as the task is complete. */
export function BoardCard(props: BoardCardProps): ReactNode {
	const { task, canMove } = props;

	return (
		<div
			role="button"
			tabIndex={0}
			aria-label={`Task ${task.taskNumber}: ${task.title}`}
			className={cx(
				'relative flex flex-none flex-col gap-2.5 overflow-hidden rounded-input border border-line bg-card px-3 pt-3 pb-3.5 select-none hover:border-primary-border hover:shadow-tab',
				canMove ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer',
			)}
			onPointerDown={canMove ? props.onPointerDown : undefined}
			onClick={props.onOpen}
			onKeyDown={(event) => event.key === 'Enter' && props.onOpen()}
		>
			{props.isDragging && (
				<span
					data-drag-placeholder
					className="absolute inset-0 z-1 rounded-input border-[1.5px] border-dashed border-primary-border bg-primary-tint"
				/>
			)}
			<span
				title={`Progress ${task.progress}%`}
				className="absolute bottom-0 left-0 h-0.75 rounded-r-xs transition-[width] duration-300"
				style={{ width: `${task.progress}%`, backgroundColor: props.color }}
			/>
			<span className="text-xs font-semibold text-subtle tabular-nums">#{task.taskNumber}</span>
			<span className="leading-snug font-medium">{task.title}</span>
			<span className="flex items-center justify-between gap-2">
				<BoardCardMeta task={task} />
				<AssigneeAvatar fullName={props.assigneeName} />
			</span>
		</div>
	);
}
