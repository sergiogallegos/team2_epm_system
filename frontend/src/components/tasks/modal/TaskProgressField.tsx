import { ReactNode, useState } from 'react';

function getValueColor(progress: number): string {
	if (progress >= 100) return 'font-bold text-status-done tabular-nums';

	return progress > 0 ? 'font-bold text-primary tabular-nums' : 'font-bold text-muted tabular-nums';
}

interface TaskProgressFieldProps {
	progress: number;
	canEdit: boolean;
	onSave: (progress: number) => void;
}

/** The label follows the drag; the value saves when the slider is released. */
export function TaskProgressField({
	progress,
	canEdit,
	onSave,
}: TaskProgressFieldProps): ReactNode {
	const [draft, setDraft] = useState<number | null>(null);
	const shown = draft ?? progress;

	function commit(): void {
		if (draft !== null && draft !== progress) onSave(draft);

		setDraft(null);
	}

	return (
		<div className="flex flex-col gap-2.5 border-b border-line pb-4.5">
			<div className="flex items-center justify-between">
				<span className="font-semibold">Progress</span>
				<span className={getValueColor(shown)}>{shown}%</span>
			</div>
			<input
				aria-label="Progress"
				className="w-full accent-primary disabled:cursor-not-allowed"
				type="range"
				min="0"
				max="100"
				step="5"
				disabled={!canEdit}
				value={shown}
				onChange={(event) => setDraft(Number(event.target.value))}
				onPointerUp={commit}
				onKeyUp={commit}
				onBlur={commit}
			/>
		</div>
	);
}
