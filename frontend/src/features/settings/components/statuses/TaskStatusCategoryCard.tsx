import { ReactNode } from 'react';
import { TaskStatusEditor } from '../../hooks/useTaskStatusEditor';
import { TaskStatusDefinition } from '../../../../types/models';
import { CATEGORY_DETAILS } from '../../../tasks/taskStatuses';
import { cx } from '../../../../utils/cx';
import { TaskStatusRow } from './TaskStatusRow';

interface TaskStatusCategoryCardProps {
	detail: (typeof CATEGORY_DETAILS)[number];
	statuses: TaskStatusDefinition[];
	editor: TaskStatusEditor;
}

/** One category and its statuses, in the order set here. */
export function TaskStatusCategoryCard({
	detail,
	statuses,
	editor,
}: TaskStatusCategoryCardProps): ReactNode {
	const rows = statuses.filter((status) => status.category === detail.category);
	const activeCount = rows.filter((status) => status.isActive).length;

	return (
		<section className="overflow-hidden rounded-card border border-line bg-card">
			<div className="flex items-start justify-between gap-4 border-b border-line-row px-4.5 py-3.5">
				<div className="flex flex-col gap-0.75">
					<h3 className="flex items-center gap-2 font-semibold">
						<span className={cx('size-2 rounded-full', detail.dotClass)} />
						{detail.label}
					</h3>
					<p className="pl-4 text-caption text-ink-secondary">{detail.description}</p>
				</div>
				<span className="rounded-full bg-primary-tint px-2 py-0.5 text-tiny font-semibold whitespace-nowrap text-primary">
					{activeCount} active
				</span>
			</div>
			{rows.map((status, index) => (
				<TaskStatusRow
					key={status.id}
					status={status}
					statuses={statuses}
					canMoveUp={index > 0}
					canMoveDown={index < rows.length - 1}
					editor={editor}
				/>
			))}
		</section>
	);
}
