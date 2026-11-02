import { ReactNode } from 'react';
import { TaskStatus } from '../../types/models';
import { CATEGORY_DETAILS } from '../../types/taskStatuses';
import { Select } from '../ui/Select';

interface StatusCategorySelectProps {
	statusName: string;
	category: TaskStatus;
	onChange: (category: TaskStatus) => void;
}

export function StatusCategorySelect(props: StatusCategorySelectProps): ReactNode {
	return (
		<Select
			aria-label={`Category of ${props.statusName}`}
			variant="inline"
			className="rounded-control border border-line-strong bg-white py-1.75 pl-2.5 text-caption"
			value={props.category}
			onChange={(event) => props.onChange(event.target.value as TaskStatus)}
		>
			{CATEGORY_DETAILS.map((detail) => (
				<option key={detail.category} value={detail.category}>
					{detail.label}
				</option>
			))}
		</Select>
	);
}
