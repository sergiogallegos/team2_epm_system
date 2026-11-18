import { CSSProperties, KeyboardEvent, ReactNode, useState } from 'react';
import { MenuState, useMenu } from '../../../hooks/useMenu';
import { TaskStatusDefinition } from '../../../types/models';
import { getStatusTint } from '../taskStatuses';
import { Icon } from '../../../components/common/Icon';
import { Popover } from '../../../components/common/Popover';
import { cx } from '../../../utils/cx';

const MENU_GAP = 4;
const OPTION_HEIGHT = 36;
const MENU_CHROME = 64;

export const STATUS_CHIP = 'rounded-badge border border-line px-2 py-0.5 text-xs font-medium';

/** Fixed to the viewport so the List's scroll area can't clip it; opens upward near the bottom. */
function getMenuPosition(trigger: HTMLElement, optionCount: number): CSSProperties {
	const rect = trigger.getBoundingClientRect();
	const height = optionCount * OPTION_HEIGHT + MENU_CHROME;

	if (rect.bottom + MENU_GAP + height > window.innerHeight)
		return { left: rect.left, bottom: window.innerHeight - rect.top + MENU_GAP };

	return { left: rect.left, top: rect.bottom + MENU_GAP };
}

function moveFocus(event: KeyboardEvent<HTMLElement>, step: number): void {
	const items = [...event.currentTarget.querySelectorAll<HTMLElement>('[role="option"]')];
	const index = items.indexOf(document.activeElement as HTMLElement);
	items[(index + step + items.length) % items.length]?.focus();
	event.preventDefault();
}

interface TaskStatusMenuProps {
	options: TaskStatusDefinition[];
	current: TaskStatusDefinition;
	label: string;
	onChange: (statusId: string) => void;
	onManageStatuses?: () => void;
}

interface StatusMenuState extends Omit<MenuState, 'onToggle'> {
	position: CSSProperties;
	onToggle: (trigger: HTMLElement) => void;
}

const SELECTED_OPTION = '[aria-selected="true"]';

/**
 * The shared menu behavior, plus what a listbox needs: it opens on the current status, arrow keys
 * move between options, and Tab closes it, since the panel sits outside the page's tab order.
 */
function useStatusMenu(optionCount: number): StatusMenuState {
	const menu = useMenu(SELECTED_OPTION);
	const [position, setPosition] = useState<CSSProperties>({});

	return {
		...menu,
		position,
		onToggle: (trigger) => {
			setPosition(getMenuPosition(trigger, optionCount));
			menu.onToggle();
		},
		onKeyDown: (event) => {
			if (event.key === 'ArrowDown') moveFocus(event, 1);

			if (event.key === 'ArrowUp') moveFocus(event, -1);

			if (event.key === 'Tab') {
				event.stopPropagation();
				menu.onCloseToTrigger();
			}

			menu.onKeyDown(event);
		},
	};
}

/** A status chip that opens a card of status chips, with Manage statuses below when offered. */
export function TaskStatusMenu(props: TaskStatusMenuProps): ReactNode {
	const { options, current, onManageStatuses } = props;
	const menu = useStatusMenu(options.length);

	function choose(statusId: string): void {
		menu.onCloseToTrigger();

		if (statusId !== current.id) props.onChange(statusId);
	}

	return (
		<span className="w-fit justify-self-start" onClick={(event) => event.stopPropagation()}>
			<button
				ref={menu.triggerRef}
				aria-label={props.label}
				aria-haspopup="listbox"
				aria-expanded={menu.isOpen}
				className={cx('flex items-center gap-1 py-1 pr-1.5 pl-2.5', STATUS_CHIP)}
				style={getStatusTint(current.color)}
				onClick={(event) => menu.onToggle(event.currentTarget)}
			>
				{current.name}
				<Icon name="chevron-down" size={12} />
			</button>
			{menu.isOpen && (
				<StatusMenuPanel menu={menu}>
					<TaskStatusOptions {...{ options, current }} label={props.label} onChoose={choose} />
					{onManageStatuses && (
						<ManageStatusesLink
							onClick={() => {
								menu.onClose();
								onManageStatuses();
							}}
						/>
					)}
				</StatusMenuPanel>
			)}
		</span>
	);
}

function StatusMenuPanel({
	menu,
	children,
}: {
	menu: StatusMenuState;
	children: ReactNode;
}): ReactNode {
	return (
		<Popover
			menu={menu}
			isAboveDialogs
			className="fixed w-56 rounded-button border border-line bg-card py-1.5 shadow-menu"
			style={menu.position}
			onKeyDown={menu.onKeyDown}
		>
			{children}
		</Popover>
	);
}

function ManageStatusesLink({ onClick }: { onClick: () => void }): ReactNode {
	return (
		<>
			<div className="my-1.5 border-t border-line" />
			<button
				className="w-full px-4 py-2 text-left text-sm font-medium hover:bg-hover"
				onClick={onClick}
			>
				Manage statuses
			</button>
		</>
	);
}

interface TaskStatusOptionsProps {
	options: TaskStatusDefinition[];
	current: TaskStatusDefinition;
	label: string;
	onChoose: (statusId: string) => void;
}

function TaskStatusOptions({
	options,
	current,
	label,
	onChoose,
}: TaskStatusOptionsProps): ReactNode {
	return (
		<div role="listbox" aria-label={label}>
			{options.map((status) => {
				const isSelected = status.id === current.id;

				return (
					<button
						key={status.id}
						role="option"
						aria-selected={isSelected}
						className={cx(
							'flex h-9 w-full items-center border-l-2 px-3.5 outline-none hover:bg-hover focus-visible:bg-hover',
							isSelected ? 'border-primary bg-hover' : 'border-transparent',
						)}
						onClick={() => onChoose(status.id)}
					>
						<span className={STATUS_CHIP} style={getStatusTint(status.color)}>
							{status.name}
						</span>
					</button>
				);
			})}
		</div>
	);
}
