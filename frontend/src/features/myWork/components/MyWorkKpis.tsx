import { ReactNode } from 'react';
import { MyWorkFigures } from '../myWork';
import { Kpi } from '../../dashboard/components/KpiRow';

/** The Dashboard's key figures, for your own tasks across every project. */
export function MyWorkKpis({ figures }: { figures: MyWorkFigures }): ReactNode {
	const { open, inProgress, overdue, dueIn7Days, done } = figures;

	return (
		<section
			aria-label="Key figures"
			className="grid grid-cols-5 divide-x divide-line rounded-card border border-line bg-card max-lg:grid-cols-3 max-lg:divide-x-0 max-md:grid-cols-2"
		>
			<Kpi label="Open" value={String(open)} note="Assigned to you" />
			<Kpi label="In progress" value={String(inProgress)} note="Started, not done" />
			<Kpi
				label="Overdue"
				value={String(overdue)}
				note="Past their due date"
				valueClass={overdue > 0 ? 'text-danger' : undefined}
			/>
			<Kpi
				label="Due in 7 days"
				value={String(dueIn7Days)}
				note="Open tasks"
				valueClass={dueIn7Days > 0 ? 'text-warning' : undefined}
			/>
			<Kpi
				label="Done"
				value={String(done)}
				note="Finished tasks"
				valueClass={done > 0 ? 'text-success' : undefined}
			/>
		</section>
	);
}
