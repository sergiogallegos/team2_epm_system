import { ReactNode } from 'react';
import { Card } from './ui/Card';

interface StatCardProps {
	label: string;
	value: number;
}

export function StatCard({ label, value }: StatCardProps): ReactNode {
	return (
		<Card className="flex flex-col">
			<strong className="text-3xl font-bold">{value}</strong>
			{label}
		</Card>
	);
}
