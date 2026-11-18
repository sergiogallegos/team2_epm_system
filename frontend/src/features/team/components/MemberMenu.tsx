import { ReactNode } from 'react';
import { useMenu } from '../../../hooks/useMenu';
import { Icon } from '../../../components/common/Icon';
import { IconButton } from '../../../components/common/IconButton';
import { Popover } from '../../../components/common/Popover';

const ITEM_CLASS =
	'block w-full rounded-control px-3 py-2 text-left hover:bg-hover max-md:min-h-11';

interface MemberMenuProps {
	memberName: string;
	canRemove: boolean;
	onChangeRole: () => void;
	onRemove: () => void;
}

export function MemberMenu(props: MemberMenuProps): ReactNode {
	const menu = useMenu();
	const choose = (action: () => void) => (): void => {
		menu.onClose();
		action();
	};

	return (
		<div className="relative" onKeyDown={menu.onKeyDown}>
			<IconButton
				ref={menu.triggerRef}
				aria-label={`Actions for ${props.memberName}`}
				aria-expanded={menu.isOpen}
				onClick={menu.onToggle}
			>
				<Icon name="more" />
			</IconButton>
			{menu.isOpen && (
				<Popover
					menu={menu}
					className="absolute top-full right-0 mt-1 w-52 rounded-button border border-line bg-card p-1.5 shadow-menu"
				>
					<button className={ITEM_CLASS} onClick={choose(props.onChangeRole)}>
						Change project role
					</button>
					{props.canRemove && (
						<button className={`${ITEM_CLASS} text-danger`} onClick={choose(props.onRemove)}>
							Remove from project
						</button>
					)}
				</Popover>
			)}
		</div>
	);
}
