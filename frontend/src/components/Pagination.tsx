import { ReactNode } from 'react';
import { Button } from './ui/Button';

interface PaginationProps {
	offset: number;
	count: number;
	onChange: (offset: number) => void;
}

/** Lists load 50 records at a time; all records remain reachable. */
export function Pagination({ offset, count, onChange }: PaginationProps): ReactNode {
	return (
		<nav aria-label="Pagination" className="mt-3.5 flex items-center justify-between gap-2 text-xs">
			<Button
				variant="secondary"
				disabled={offset === 0}
				onClick={() => onChange(Math.max(0, offset - 50))}
			>
				Previous
			</Button>
			<span>Page {offset / 50 + 1}</span>
			<Button variant="secondary" disabled={count < 50} onClick={() => onChange(offset + 50)}>
				Next
			</Button>
		</nav>
	);
}
