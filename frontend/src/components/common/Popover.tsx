import { CSSProperties, KeyboardEvent, ReactNode } from 'react';
import { MenuState } from '../../hooks/useMenu';
import { cx } from '../../utils/cx';

interface PopoverProps {
	menu: Pick<MenuState, 'panelRef' | 'onClose'>;
	/** Position, size, and look of the panel. */
	className: string;
	/** For menus that open inside a dialog, such as the Task modal's status picker. */
	isAboveDialogs?: boolean;
	style?: CSSProperties;
	onKeyDown?: (event: KeyboardEvent<HTMLElement>) => void;
	children: ReactNode;
}

/** A menu's panel over a transparent backdrop, so a click anywhere else closes it. */
export function Popover(props: PopoverProps): ReactNode {
	const { menu, isAboveDialogs = false } = props;

	return (
		<>
			<div
				className={cx('fixed inset-0', isAboveDialogs ? 'z-35' : 'z-20')}
				onClick={menu.onClose}
			/>
			<div
				ref={menu.panelRef}
				className={cx(isAboveDialogs ? 'z-36' : 'z-21', props.className)}
				style={props.style}
				onKeyDown={props.onKeyDown}
			>
				{props.children}
			</div>
		</>
	);
}
