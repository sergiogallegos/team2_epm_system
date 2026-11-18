import { ReactNode } from 'react';
import { Icon } from '../../../components/common/Icon';

export function BoardHint(): ReactNode {
	return (
		<span className="flex items-center gap-1.5 text-caption text-muted max-md:hidden">
			<Icon name="grip" size={14} />
			Drag cards between columns · progress updates automatically
		</span>
	);
}
