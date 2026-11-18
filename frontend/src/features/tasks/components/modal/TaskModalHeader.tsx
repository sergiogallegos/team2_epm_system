import { ReactNode } from 'react';
import { SaveState } from '../../hooks/useTaskAutosave';
import { Icon } from '../../../../components/common/Icon';
import { IconButton } from '../../../../components/common/IconButton';
import { SaveIndicator } from './SaveIndicator';

interface TaskModalHeaderProps {
	projectName: string;
	taskNumber: number;
	saveState: SaveState;
	roleChip: string | null;
	onPrevious: (() => void) | null;
	onNext: (() => void) | null;
	onClose: () => void;
}

export function TaskModalHeader(props: TaskModalHeaderProps): ReactNode {
	return (
		<div className="flex items-center justify-between gap-3">
			<div className="flex items-center gap-1.5 text-caption">
				<span className="font-semibold text-primary">{props.projectName}</span>
				<span className="text-faint">/</span>
				<span className="text-ink-secondary">Task {props.taskNumber}</span>
			</div>
			<div className="flex items-center gap-1.5">
				<SaveIndicator saveState={props.saveState} />
				{props.roleChip && (
					<span className="mr-2 rounded-full border border-line bg-canvas px-2.5 py-0.5 text-xs font-medium text-ink-secondary">
						{props.roleChip}
					</span>
				)}
				<IconButton
					aria-label="Previous task"
					disabled={!props.onPrevious}
					onClick={props.onPrevious ?? undefined}
				>
					<Icon name="chevron-left" />
				</IconButton>
				<IconButton
					aria-label="Next task"
					disabled={!props.onNext}
					onClick={props.onNext ?? undefined}
				>
					<Icon name="chevron-right" />
				</IconButton>
				<IconButton aria-label="Close" onClick={props.onClose}>
					<Icon name="close" />
				</IconButton>
			</div>
		</div>
	);
}
