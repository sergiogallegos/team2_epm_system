import { ReactNode } from 'react';

interface MemberFilterFooterProps {
	selectedCount: number;
	memberCount: number;
	onClear: () => void;
}

export function MemberFilterFooter(props: MemberFilterFooterProps): ReactNode {
	const { selectedCount } = props;

	return (
		<div className="flex items-center justify-between border-t border-line-row px-3.5 py-2 text-caption">
			<span className="text-muted">
				{selectedCount ? `${selectedCount} selected` : `${props.memberCount} team members`}
			</span>
			<button
				className="font-medium text-primary disabled:text-control-border"
				disabled={selectedCount === 0}
				onClick={props.onClear}
			>
				Clear
			</button>
		</div>
	);
}
