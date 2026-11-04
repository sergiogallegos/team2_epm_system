import { ReactNode } from 'react';
import { getAttentionLabel } from '../../types/dashboard';
import { DashboardMetrics, NeedsAttentionItem } from '../../types/models';
import { DASHBOARD_LIST_SCROLL, DashboardCard } from './DashboardCard';
import { TaskSummaryRow } from './TaskSummaryRow';

export const REASON_CLASSES: Record<NeedsAttentionItem['reason'], string> = {
	OVERDUE: 'bg-danger-bg text-danger',
	DUE_SOON: 'bg-warning-bg text-warning',
	UNASSIGNED: 'bg-role-member-bg text-ink-secondary',
};

interface NeedsAttentionCardProps {
	metrics: DashboardMetrics;
	onOpenTask: (taskId: string) => void;
}

export function NeedsAttentionCard({ metrics, onOpenTask }: NeedsAttentionCardProps): ReactNode {
	const { needsAttention } = metrics;

	return (
		<DashboardCard
			title="Needs attention"
			note="Overdue, due within 7 days or unassigned"
			scrollClass={DASHBOARD_LIST_SCROLL}
		>
			{needsAttention.length === 0 && (
				<p className="px-5 py-6 text-caption text-muted">Nothing needs attention right now.</p>
			)}
			<ul>
				{needsAttention.map((item) => (
					<li key={item.id} className="border-t border-line-row first:border-t-0">
						<TaskSummaryRow
							taskNumber={item.taskNumber}
							title={item.title}
							detail={`${item.assigneeName ?? 'No assignee'} · ${item.progress}% done`}
							dueDate={item.dueDate}
							badge={{ label: getAttentionLabel(item), tone: REASON_CLASSES[item.reason] }}
							isOverdue={item.reason === 'OVERDUE'}
							onOpen={() => onOpenTask(item.id)}
						/>
					</li>
				))}
			</ul>
		</DashboardCard>
	);
}
