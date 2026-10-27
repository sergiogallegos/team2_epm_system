import { ReactNode } from 'react';

interface PaginationProps {
	offset: number;
	count: number;
	onChange: (offset: number) => void;
}

/** Lists load 50 records at a time; all records remain reachable. */
export function Pagination({ offset, count, onChange }: PaginationProps): ReactNode {
	return (
		<nav aria-label="Pagination" className="row">
			<button
				className="secondary"
				disabled={offset === 0}
				onClick={() => onChange(Math.max(0, offset - 50))}
			>
				Previous
			</button>
			<span>Page {offset / 50 + 1}</span>
			<button className="secondary" disabled={count < 50} onClick={() => onChange(offset + 50)}>
				Next
			</button>
		</nav>
	);
}
