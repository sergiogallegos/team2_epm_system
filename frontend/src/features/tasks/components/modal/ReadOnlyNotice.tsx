import { ReactNode } from 'react';
import { Icon } from '../../../../components/common/Icon';

/** Every task in a Completed project is locked, for every role. */
export function ReadOnlyNotice(): ReactNode {
	return (
		<p className="-mt-1 mb-3 flex items-center gap-2 rounded-input border border-primary-border bg-primary-tint px-3.5 py-2 text-caption text-primary-hover">
			<Icon name="lock" size={14} />
			This project is completed, so its tasks are read-only until it is set back to Active.
		</p>
	);
}
