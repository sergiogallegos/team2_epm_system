import { KeyboardEvent, RefObject, useEffect, useRef, useState } from 'react';

const FIRST_CONTROL = 'button:not(:disabled), input:not(:disabled), [href], [tabindex="0"]';

export interface MenuState {
	isOpen: boolean;
	triggerRef: RefObject<HTMLButtonElement | null>;
	panelRef: RefObject<HTMLDivElement | null>;
	onToggle: () => void;
	/** Closes without moving focus, as for an outside click or a choice that opens a dialog. */
	onClose: () => void;
	onCloseToTrigger: () => void;
	/** Put on an element holding the panel, usually the one holding the trigger too. */
	onKeyDown: (event: KeyboardEvent<HTMLElement>) => void;
}

/**
 * A popup menu. Opening focuses the first match for `focusOnOpen` inside the panel; Esc closes it
 * and returns focus to the trigger, without also closing a dialog the menu sits in.
 */
export function useMenu(focusOnOpen = FIRST_CONTROL): MenuState {
	const [isOpen, setIsOpen] = useState(false);
	const triggerRef = useRef<HTMLButtonElement>(null);
	const panelRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		if (isOpen) panelRef.current?.querySelector<HTMLElement>(focusOnOpen)?.focus();
	}, [isOpen, focusOnOpen]);

	function onCloseToTrigger(): void {
		setIsOpen(false);
		triggerRef.current?.focus();
	}

	return {
		isOpen,
		triggerRef,
		panelRef,
		onToggle: () => setIsOpen(!isOpen),
		onClose: () => setIsOpen(false),
		onCloseToTrigger,
		onKeyDown: (event) => {
			if (!isOpen || event.key !== 'Escape') return;

			event.stopPropagation();
			onCloseToTrigger();
		},
	};
}
