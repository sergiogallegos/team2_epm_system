import { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { DashboardMetrics } from '../../../types/models';
import { Button } from '../../../components/common/Button';
import { EmptyState } from '../../../components/common/EmptyState';
import { HealthCard } from './HealthCard';
import { KpiRow } from './KpiRow';
import { NeedsAttentionCard } from './NeedsAttentionCard';
import { PriorityCard } from './PriorityCard';
import { StatusCard } from './StatusCard';
import { WorkloadCard } from './WorkloadCard';

function formatUpdatedAt(updatedAt: string): string {
	return new Date(updatedAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

interface DashboardViewProps {
	projectName: string;
	metrics: DashboardMetrics;
	onOpenTask: (taskId: string) => void;
}

/** The whole Dashboard for loaded metrics, or the empty state when there is too little to show. */
export function DashboardView({ projectName, metrics, onOpenTask }: DashboardViewProps): ReactNode {
	if (!metrics.hasEnoughData)
		return (
			<EmptyState
				title="Not enough data yet"
				text="Health, progress and workload appear once tasks have start dates, due dates and an assignee."
			>
				<Link to="../list" relative="path">
					<Button variant="secondary">Go to List</Button>
				</Link>
			</EmptyState>
		);

	return (
		<div className="flex flex-col gap-4">
			<header className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
				<div>
					<h1 className="text-2xl font-bold">Dashboard</h1>
					<p className="text-muted">Health, progress and risk for {projectName}.</p>
				</div>
				<span className="text-xs text-muted">Updated {formatUpdatedAt(metrics.updatedAt)}</span>
			</header>
			<HealthCard metrics={metrics} />
			<KpiRow metrics={metrics} />
			<div className="grid grid-cols-2 gap-4 max-lg:grid-cols-1">
				<StatusCard metrics={metrics} />
				<WorkloadCard metrics={metrics} />
			</div>
			<div className="grid grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] gap-4 max-lg:grid-cols-1">
				<NeedsAttentionCard metrics={metrics} onOpenTask={onOpenTask} />
				<PriorityCard metrics={metrics} />
			</div>
		</div>
	);
}
