import { PointerEvent, useEffect, useRef, useState } from 'react';
import { CardDragSession } from '../cardDragSession';

export interface BoardDrag {
	draggingTaskId: string | null;
	overColumnId: string | null;
	onPointerDown: (event: PointerEvent<HTMLElement>, taskId: string) => void;
	wasJustDragged: () => boolean;
}

/** Which card is moving and over which column. A click right after a drop is ignored. */
export function useBoardDrag(onDrop: (taskId: string, columnId: string) => void): BoardDrag {
	const [draggingTaskId, setDraggingTaskId] = useState<string | null>(null);
	const [overColumnId, setOverColumnId] = useState<string | null>(null);
	const session = useRef<CardDragSession | null>(null);
	const isJustDragged = useRef(false);

	useEffect(() => () => session.current?.stop(), []);

	function onPointerDown(event: PointerEvent<HTMLElement>, taskId: string): void {
		if (event.button !== 0) return;

		session.current?.stop();
		session.current = new CardDragSession(event, {
			onBegin: () => setDraggingTaskId(taskId),
			onOver: setOverColumnId,
			onEnd: (columnId) => {
				isJustDragged.current = true;
				setTimeout(() => (isJustDragged.current = false), 0);
				setDraggingTaskId(null);
				setOverColumnId(null);

				if (columnId) onDrop(taskId, columnId);
			},
		});
	}

	return {
		draggingTaskId,
		overColumnId,
		onPointerDown,
		wasJustDragged: () => isJustDragged.current,
	};
}
