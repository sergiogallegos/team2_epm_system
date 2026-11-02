import { ReactNode } from 'react';
import { getAttentionLabel } from '../../types/dashboard';
import { formatShortDate } from '../../types/display';
import { DashboardMetrics, NeedsAttentionItem } from '../../types/models';
import { cx } from '../ui/cx';
import { DashboardCard } from './DashboardCard';

const REASON_CLASSES: Record<NeedsAttentionItem['reason'], string> = {
	OVERDUE: 'bg-danger-bg text-danger',
	DUE_SOON: 'bg-warning-bg text-warning',
	UNASSIGNED: 'bg-role-member-bg text-ink-secondary',
};

function AttentionRow({
	item,
	onOpen,
}: {
	item: NeedsAttentionItem;
	onOpen: () => void;
}): ReactNode {
	return (
		<button
			className="grid w-full grid-cols-[40px_minmax(0,1fr)_auto] items-center gap-x-3 px-5 py-3 text-left hover:bg-surface max-md:min-h-11"
			onClick={onOpen}
		>
			<span className="text-caption text-subtle tabular-nums">#{item.taskNumber}</span>
			<span className="min-w-0">
				<span className="block truncate font-medium">{item.title}</span>
				<span className="block truncate text-xs text-muted">
					{item.assigneeName ?? 'No assignee'} · {item.progress}% done
				</span>
			</span>
			<span className="flex flex-col items-end gap-1">
				<span
					className={cx(
						'rounded-badge px-1.5 py-0.5 text-tiny font-semibold whitespace-nowrap',
						REASON_CLASSES[item.reason],
					)}
				>
					{getAttentionLabel(item)}
				</span>
				<span
					className={cx(
						'text-caption',
						item.reason === 'OVERDUE' ? 'text-overdue' : 'text-ink-secondary',
					)}
				>
					{formatShortDate(item.dueDate)}
				</span>
			</span>
		</button>
	);
}

interface NeedsAttentionCardProps {
	metrics: DashboardMetrics;
	onOpenTask: (taskId: string) => void;
}

export function NeedsAttentionCard({ metrics, onOpenTask }: NeedsAttentionCardProps): ReactNode {
	const { needsAttention } = metrics;

	return (
		<DashboardCard title="Needs attention" note="Overdue, due within 7 days or unassigned">
			{needsAttention.length === 0 && (
				<p className="px-5 py-6 text-caption text-muted">Nothing needs attention right now.</p>
			)}
			<ul>
				{needsAttention.map((item) => (
					<li key={item.id} className="border-t border-line-row first:border-t-0">
						<AttentionRow item={item} onOpen={() => onOpenTask(item.id)} />
					</li>
				))}
			</ul>
		</DashboardCard>
	);
}
