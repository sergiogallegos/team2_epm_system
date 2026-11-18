import { ReactNode } from 'react';
import { SaveState } from '../../hooks/useTaskAutosave';
import { Icon } from '../../../../components/common/Icon';
import { cx } from '../../../../utils/cx';

const SAVE_LABELS: Record<SaveState, string> = {
	saved: 'All changes saved',
	saving: 'Saving…',
	error: 'Not saved',
};

const SAVE_COLORS: Record<SaveState, string> = {
	saved: 'text-success',
	saving: 'text-muted',
	error: 'text-danger',
};

interface SaveIndicatorProps {
	saveState: SaveState;
}

export function SaveIndicator({ saveState }: SaveIndicatorProps): ReactNode {
	return (
		<span
			role="status"
			className={cx('mr-2.5 flex items-center gap-1.5 text-caption', SAVE_COLORS[saveState])}
		>
			{saveState === 'saved' && <Icon name="check" size={14} />}
			{SAVE_LABELS[saveState]}
		</span>
	);
}
