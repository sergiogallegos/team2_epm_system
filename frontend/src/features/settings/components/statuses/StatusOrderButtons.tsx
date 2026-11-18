import { ReactNode } from 'react';
import { Icon } from '../../../../components/common/Icon';

interface StatusOrderButtonsProps {
	statusName: string;
	canMoveUp: boolean;
	canMoveDown: boolean;
	onMove: (direction: 'up' | 'down') => void;
}

export function StatusOrderButtons(props: StatusOrderButtonsProps): ReactNode {
	return (
		<span className="flex flex-col items-center leading-none">
			<button
				type="button"
				aria-label={`Move ${props.statusName} up`}
				className="rotate-180 text-ink-secondary disabled:text-control-border"
				disabled={!props.canMoveUp}
				onClick={() => props.onMove('up')}
			>
				<Icon name="chevron-down" size={14} />
			</button>
			<button
				type="button"
				aria-label={`Move ${props.statusName} down`}
				className="text-ink-secondary disabled:text-control-border"
				disabled={!props.canMoveDown}
				onClick={() => props.onMove('down')}
			>
				<Icon name="chevron-down" size={14} />
			</button>
		</span>
	);
}
