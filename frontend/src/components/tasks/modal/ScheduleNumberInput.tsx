import { ReactNode, useEffect, useState } from 'react';

interface ScheduleNumberInputProps {
	label: string;
	unit: string;
	value: number | null;
	onCommit: (value: number | null) => void;
}

/** Saves when leaving the field or pressing Enter. */
export function ScheduleNumberInput(props: ScheduleNumberInputProps): ReactNode {
	const { value } = props;
	const [draft, setDraft] = useState(value === null ? '' : String(value));

	useEffect(() => setDraft(value === null ? '' : String(value)), [value]);

	function commit(): void {
		const next = draft.trim() === '' ? null : Number(draft);

		if (next !== value) props.onCommit(next);
	}

	return (
		<span className="flex items-center gap-2">
			<input
				aria-label={props.label}
				className="w-16 rounded-control border border-line-strong bg-white px-2 py-1.25 text-right text-caption font-medium"
				type="number"
				min="0"
				value={draft}
				onChange={(event) => setDraft(event.target.value)}
				onBlur={commit}
				onKeyDown={(event) => {
					if (event.key === 'Enter') commit();
				}}
			/>
			<span className="w-19 text-xs text-muted">{props.unit}</span>
		</span>
	);
}
