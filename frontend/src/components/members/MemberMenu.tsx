import { ReactNode, useState } from 'react';
import { Icon } from '../layout/Icon';
import { IconButton } from '../ui/IconButton';

const ITEM_CLASS =
	'block w-full rounded-control px-3 py-2 text-left hover:bg-hover max-md:min-h-11';

interface MemberMenuProps {
	memberName: string;
	canRemove: boolean;
	onChangeRole: () => void;
	onRemove: () => void;
}

export function MemberMenu(props: MemberMenuProps): ReactNode {
	const [isOpen, setIsOpen] = useState(false);
	const choose = (action: () => void) => (): void => {
		setIsOpen(false);
		action();
	};

	return (
		<div className="relative">
			<IconButton
				aria-label={`Actions for ${props.memberName}`}
				aria-expanded={isOpen}
				onClick={() => setIsOpen(!isOpen)}
			>
				<Icon name="more" />
			</IconButton>
			{isOpen && (
				<>
					<div className="fixed inset-0 z-20" onClick={() => setIsOpen(false)} />
					<div className="absolute top-full right-0 z-21 mt-1 w-52 rounded-button border border-line bg-white p-1.5 shadow-menu">
						<button className={ITEM_CLASS} onClick={choose(props.onChangeRole)}>
							Change project role
						</button>
						{props.canRemove && (
							<button className={`${ITEM_CLASS} text-danger`} onClick={choose(props.onRemove)}>
								Remove from project
							</button>
						)}
					</div>
				</>
			)}
		</div>
	);
}
