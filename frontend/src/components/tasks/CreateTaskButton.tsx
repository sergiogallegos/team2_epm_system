import { ReactNode } from 'react';
import { Icon } from '../layout/Icon';

interface CreateTaskButtonProps {
	onClick: () => void;
}

export function CreateTaskButton({ onClick }: CreateTaskButtonProps): ReactNode {
	return (
		<button
			className="flex w-full items-center gap-2 border-t border-line-row px-5 py-3 font-medium text-primary"
			onClick={onClick}
		>
			<Icon name="plus" size={16} />
			Create task
		</button>
	);
}
