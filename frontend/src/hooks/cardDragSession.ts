import { PointerEvent as ReactPointerEvent } from 'react';

const DRAG_THRESHOLD_PX = 5;
const LONG_PRESS_MS = 400;
const EDGE_SCROLL_ZONE_PX = 48;
const EDGE_SCROLL_STEP_PX = 12;
const EDGE_SCROLL_INTERVAL_MS = 16;

export interface CardDragCallbacks {
	onBegin: () => void;
	onOver: (columnId: string | null) => void;
	onEnd: (columnId: string | null) => void;
}

function findColumnId(x: number, y: number): string | null {
	const column = document.elementFromPoint(x, y)?.closest('[data-column-id]');

	return column?.getAttribute('data-column-id') ?? null;
}

/**
 * Follows one pointer from press to release. A mouse drags after 5px. A finger drags after a
 * long press, so a quick swipe still scrolls the board. The dragged copy stays fully opaque.
 */
export class CardDragSession {
	private readonly element: HTMLElement;
	private readonly isTouch: boolean;
	private readonly startX: number;
	private readonly startY: number;
	private readonly offsetX: number;
	private readonly offsetY: number;
	private x: number;
	private y: number;
	private ghost: HTMLElement | null = null;
	private pressTimer: ReturnType<typeof setTimeout> | undefined;
	private scrollTimer: ReturnType<typeof setInterval> | undefined;

	constructor(
		event: ReactPointerEvent<HTMLElement>,
		private readonly callbacks: CardDragCallbacks,
	) {
		this.element = event.currentTarget;
		const box = this.element.getBoundingClientRect();
		this.isTouch = event.pointerType === 'touch';
		this.startX = this.x = event.clientX;
		this.startY = this.y = event.clientY;
		this.offsetX = event.clientX - box.left;
		this.offsetY = event.clientY - box.top;
		this.element.setPointerCapture(event.pointerId);
		window.addEventListener('pointermove', this.handleMove);
		window.addEventListener('pointerup', this.handleRelease);
		window.addEventListener('pointercancel', this.handleCancel);
		window.addEventListener('touchmove', this.blockScroll, { passive: false });
		window.addEventListener('contextmenu', this.blockMenu);

		if (this.isTouch) this.pressTimer = setTimeout(() => this.begin(), LONG_PRESS_MS);
	}

	/** Leaves the page as it was. Safe to call more than once. */
	readonly stop = (): void => {
		window.removeEventListener('pointermove', this.handleMove);
		window.removeEventListener('pointerup', this.handleRelease);
		window.removeEventListener('pointercancel', this.handleCancel);
		window.removeEventListener('touchmove', this.blockScroll);
		window.removeEventListener('contextmenu', this.blockMenu);
		clearTimeout(this.pressTimer);
		clearInterval(this.scrollTimer);
		this.ghost?.remove();
		this.ghost = null;
		document.body.style.cursor = '';
	};

	private begin(): void {
		const ghost = this.element.cloneNode(true) as HTMLElement;
		Object.assign(ghost.style, {
			position: 'fixed',
			left: '0',
			top: '0',
			width: `${this.element.offsetWidth}px`,
			margin: '0',
			pointerEvents: 'none',
			zIndex: '50',
			opacity: '1',
			transformOrigin: '0 0',
			boxShadow: 'var(--shadow-menu)',
			cursor: 'grabbing',
		});
		ghost.setAttribute('aria-hidden', 'true');
		ghost.dataset.dragGhost = 'true';
		document.body.append(ghost);
		document.body.style.cursor = 'grabbing';
		this.ghost = ghost;
		this.place();
		this.scrollTimer = setInterval(() => this.scrollAtEdge(), EDGE_SCROLL_INTERVAL_MS);
		this.callbacks.onBegin();
	}

	private place(): void {
		if (!this.ghost) return;

		const x = this.x - this.offsetX;
		const y = this.y - this.offsetY;
		this.ghost.style.transform = `translate(${x}px, ${y}px) rotate(2deg)`;
		this.callbacks.onOver(findColumnId(this.x, this.y));
	}

	/** Lets a card reach columns that are scrolled out of view, as on a phone. */
	private scrollAtEdge(): void {
		const board = this.element.closest('[data-board-scroller]');

		if (!board) return;

		const { left, right } = board.getBoundingClientRect();

		if (this.x > right - EDGE_SCROLL_ZONE_PX) board.scrollLeft += EDGE_SCROLL_STEP_PX;
		else if (this.x < left + EDGE_SCROLL_ZONE_PX) board.scrollLeft -= EDGE_SCROLL_STEP_PX;
		else return;

		this.callbacks.onOver(findColumnId(this.x, this.y));
	}

	private readonly handleMove = (event: PointerEvent): void => {
		this.x = event.clientX;
		this.y = event.clientY;

		if (this.ghost) {
			this.place();

			return;
		}

		if (Math.hypot(this.x - this.startX, this.y - this.startY) < DRAG_THRESHOLD_PX) return;

		if (this.isTouch) this.stop();
		else this.begin();
	};

	private readonly handleRelease = (): void => {
		const wasDragging = this.ghost !== null;
		this.stop();

		if (wasDragging) this.callbacks.onEnd(findColumnId(this.x, this.y));
	};

	private readonly handleCancel = (): void => {
		const wasDragging = this.ghost !== null;
		this.stop();

		if (wasDragging) this.callbacks.onEnd(null);
	};

	private readonly blockScroll = (event: TouchEvent): void => {
		if (this.ghost) event.preventDefault();
	};

	/** A long press would otherwise open the browser menu and end the drag. */
	private readonly blockMenu = (event: Event): void => {
		if (this.isTouch) event.preventDefault();
	};
}
