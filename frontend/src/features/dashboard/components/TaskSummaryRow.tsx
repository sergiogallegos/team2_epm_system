import { ReactNode } from 'react';
import { formatShortDate } from '../../../utils/display';
import { Badge } from '../../../components/common/Badge';
import { cx } from '../../../utils/cx';

interface TaskSummaryRowProps {
	taskNumber: number;
	title: string;
	/** The second line: who has it on the Dashboard, which project on My work. */
	detail: string;
	dueDate: string | null;
	badge?: { label: string; tone: string };
	isOverdue?: boolean;
	onOpen: () => void;
}

/** One task in a Dashboard-style list: number, title, a detail line, and its due date. */
export function TaskSummaryRow(props: TaskSummaryRowProps): ReactNode {
	const { taskNumber, title, detail, dueDate, badge, isOverdue, onOpen } = props;

	return (
		<button
			className="grid w-full grid-cols-[40px_minmax(0,1fr)_auto] items-center gap-x-3 px-5 py-3 text-left hover:bg-surface max-md:min-h-11"
			onClick={onOpen}
		>
			<span className="text-caption text-subtle tabular-nums">#{taskNumber}</span>
			<span className="min-w-0">
				<span className="block truncate font-medium">{title}</span>
				<span className="block truncate text-xs text-muted">{detail}</span>
			</span>
			<span className="flex flex-col items-end gap-1">
				{badge && <Badge tone={badge.tone}>{badge.label}</Badge>}
				<span className={cx('text-caption', isOverdue ? 'text-overdue' : 'text-ink-secondary')}>
					{formatShortDate(dueDate)}
				</span>
			</span>
		</button>
	);
}
