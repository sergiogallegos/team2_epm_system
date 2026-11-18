import { ReactNode } from 'react';
import { Button } from './Button';
import { cx } from '../../utils/cx';

interface ConfirmPromptProps {
	message: ReactNode;
	/** The safe choice, such as "Keep task" or "Stay". */
	keepLabel: string;
	confirmLabel: string;
	confirmVariant: 'primary' | 'danger';
	size?: 'regular' | 'small';
	isBusy?: boolean;
	className?: string;
	onKeep: () => void;
	onConfirm: () => void;
}

/**
 * Asks before an action that is hard to undo. Every confirmation shares this layout; each caller
 * supplies only its wording and what happens on each choice.
 */
export function ConfirmPrompt(props: ConfirmPromptProps): ReactNode {
	const { size = 'regular', isBusy = false } = props;

	return (
		<span className={cx('flex flex-wrap items-center gap-2.5', props.className)}>
			<span className="text-caption">{props.message}</span>
			<span className="flex items-center gap-2.5">
				<Button size={size} variant="secondary" onClick={props.onKeep}>
					{props.keepLabel}
				</Button>
				<Button
					size={size}
					variant={props.confirmVariant}
					disabled={isBusy}
					onClick={props.onConfirm}
				>
					{props.confirmLabel}
				</Button>
			</span>
		</span>
	);
}
