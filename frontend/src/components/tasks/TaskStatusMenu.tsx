import {
	CSSProperties,
	KeyboardEvent,
	ReactNode,
	RefObject,
	useEffect,
	useRef,
	useState,
} from 'react';
import { TaskStatusDefinition } from '../../types/models';
import { getStatusTint } from '../../types/taskStatuses';
import { Icon } from '../layout/Icon';
import { cx } from '../ui/cx';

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

interface StatusMenuState {
	position: CSSProperties | null;
	triggerRef: RefObject<HTMLButtonElement | null>;
	menuRef: RefObject<HTMLDivElement | null>;
	onToggle: (trigger: HTMLElement) => void;
	onDismiss: () => void;
	onClose: () => void;
	onKeyDown: (event: KeyboardEvent<HTMLElement>) => void;
}

/** Opening focuses the current status; closing by choice or keyboard returns focus to the chip. */
function useStatusMenu(optionCount: number): StatusMenuState {
	const [position, setPosition] = useState<CSSProperties | null>(null);
	const triggerRef = useRef<HTMLButtonElement>(null);
	const menuRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		if (position) menuRef.current?.querySelector<HTMLElement>('[aria-selected="true"]')?.focus();
	}, [position]);

	function onClose(): void {
		setPosition(null);
		triggerRef.current?.focus();
	}

	return {
		position,
		triggerRef,
		menuRef,
		onToggle: (trigger) => setPosition(position ? null : getMenuPosition(trigger, optionCount)),
		onDismiss: () => setPosition(null),
		onClose,
		onKeyDown: (event) => {
			if (event.key === 'ArrowDown') moveFocus(event, 1);

			if (event.key === 'ArrowUp') moveFocus(event, -1);

			if (event.key === 'Escape' || event.key === 'Tab') {
				event.stopPropagation();
				onClose();
			}
		},
	};
}

/** A status chip that opens a card of status chips, with Manage statuses below when offered. */
export function TaskStatusMenu(props: TaskStatusMenuProps): ReactNode {
	const { options, current, onManageStatuses } = props;
	const menu = useStatusMenu(options.length);

	function choose(statusId: string): void {
		menu.onClose();

		if (statusId !== current.id) props.onChange(statusId);
	}

	return (
		<span className="w-fit justify-self-start" onClick={(event) => event.stopPropagation()}>
			<button
				ref={menu.triggerRef}
				aria-label={props.label}
				aria-haspopup="listbox"
				aria-expanded={Boolean(menu.position)}
				className={cx('flex items-center gap-1 py-1 pr-1.5 pl-2.5', STATUS_CHIP)}
				style={getStatusTint(current.color)}
				onClick={(event) => menu.onToggle(event.currentTarget)}
			>
				{current.name}
				<Icon name="chevron-down" size={12} />
			</button>
			{menu.position && (
				<StatusMenuPanel menu={menu}>
					<TaskStatusOptions {...{ options, current }} label={props.label} onChoose={choose} />
					{onManageStatuses && (
						<ManageStatusesLink
							onClick={() => {
								menu.onDismiss();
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
		<>
			<div className="fixed inset-0 z-35" onClick={menu.onDismiss} />
			<div
				ref={menu.menuRef}
				className="fixed z-36 w-56 rounded-button border border-line bg-card py-1.5 shadow-menu"
				style={menu.position ?? undefined}
				onKeyDown={menu.onKeyDown}
			>
				{children}
			</div>
		</>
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
