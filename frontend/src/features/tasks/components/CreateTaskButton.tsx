import { ReactNode } from 'react';
import { Icon } from '../../../components/common/Icon';

interface CreateTaskButtonProps {
	onClick: () => void;
}

export function CreateTaskButton({ onClick }: CreateTaskButtonProps): ReactNode {
	return (
		<button
			className="flex items-center gap-2 px-5 py-3 font-medium text-primary"
			onClick={onClick}
		>
			<Icon name="plus" size={16} />
			Create task
		</button>
	);
}
