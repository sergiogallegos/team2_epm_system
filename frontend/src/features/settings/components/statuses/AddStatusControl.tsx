import { ReactNode } from 'react';
import { Icon } from '../../../../components/common/Icon';
import { Button } from '../../../../components/common/Button';

interface AddStatusControlProps {
	canManage: boolean;
	onAdd: () => void;
}

export function AddStatusControl({ canManage, onAdd }: AddStatusControlProps): ReactNode {
	if (!canManage)
		return <p className="text-caption text-muted">Only Owners and Managers can change statuses.</p>;

	return (
		<div>
			<Button size="small" onClick={onAdd}>
				<Icon name="plus" size={16} />
				Add status
			</Button>
		</div>
	);
}
