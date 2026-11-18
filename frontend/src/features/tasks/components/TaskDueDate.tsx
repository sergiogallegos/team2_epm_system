import { ReactNode } from 'react';
import { formatShortDate } from '../../../utils/display';

interface TaskDueDateProps {
	dueDate: string | null;
	isOverdue: boolean;
}

export function TaskDueDate({ dueDate, isOverdue }: TaskDueDateProps): ReactNode {
	if (!isOverdue) return <span>{formatShortDate(dueDate)}</span>;

	return (
		<span className="flex items-center gap-1.5 text-overdue">
			{formatShortDate(dueDate)}
			<span title="Overdue" className="size-1.5 rounded-full bg-overdue" />
		</span>
	);
}
