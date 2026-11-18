import { DashboardMetrics, NeedsAttentionItem } from '../../types/models';
import { countOf } from '../../utils/display';

/** The sentence beside the health score, for example "1% ahead of plan". */
export function getDashboardSummary(metrics: DashboardMetrics): string {
	const { pp, dg, overdue, unassigned } = metrics;
	const plan = dg === 0 ? 'on plan' : `${Math.abs(dg)}% ${dg > 0 ? 'ahead of' : 'behind'} plan`;

	return `The project is ${pp}% complete and ${plan}, with ${countOf(overdue, 'overdue task')} and ${countOf(unassigned, 'unassigned task')}.`;
}

export function formatPercent(count: number, total: number): string {
	return total === 0 ? '0%' : `${Math.round((count / total) * 100)}%`;
}

/** A bar's width against the largest value shown, so the busiest person fills the track. */
export function getBarWidth(value: number, largest: number): string {
	return largest === 0 ? '0%' : `${(value / largest) * 100}%`;
}

export function getAttentionLabel({
	reason,
	daysUntilDue,
}: Pick<NeedsAttentionItem, 'reason' | 'daysUntilDue'>): string {
	if (reason === 'UNASSIGNED') return 'Unassigned';

	const days = Math.abs(daysUntilDue ?? 0);

	if (reason === 'OVERDUE') return `${countOf(days, 'day')} overdue`;

	return days === 0 ? 'Due today' : `Due in ${countOf(days, 'day')}`;
}

export interface DonutSegment {
	key: string;
	label: string;
	count: number;
	strokeClass: string;
	dotClass: string;
	/** Where this arc starts and how long it is, as percentages of the circle. */
	offset: number;
	length: number;
}

/** The three categories in the order they read; cancelled tasks are never counted. */
export function getDonutSegments({
	statusCounts,
}: Pick<DashboardMetrics, 'statusCounts'>): DonutSegment[] {
	const total = statusCounts.todo + statusCounts.inProgress + statusCounts.done;
	const rows = [
		{
			key: 'todo',
			label: 'To Do',
			count: statusCounts.todo,
			strokeClass: 'stroke-status-todo',
			dotClass: 'bg-status-todo',
		},
		{
			key: 'inProgress',
			label: 'In Progress',
			count: statusCounts.inProgress,
			strokeClass: 'stroke-status-in-progress',
			dotClass: 'bg-status-in-progress',
		},
		{
			key: 'done',
			label: 'Done',
			count: statusCounts.done,
			strokeClass: 'stroke-status-done',
			dotClass: 'bg-status-done',
		},
	];
	let offset = 0;

	return rows.map((row) => {
		const length = total === 0 ? 0 : (row.count / total) * 100;
		const segment = { ...row, offset, length };
		offset += length;

		return segment;
	});
}
