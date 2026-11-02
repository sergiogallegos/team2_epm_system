import { ReactNode, useEffect, useState } from 'react';

const SAVE_DELAY_MS = 400;

interface StatusColorInputProps {
	statusName: string;
	color: string;
	onChange: (color: string) => void;
}

/** The picker reports every shade while dragging, so only the settled color is saved. */
export function StatusColorInput({
	statusName,
	color,
	onChange,
}: StatusColorInputProps): ReactNode {
	const [draft, setDraft] = useState(color);

	useEffect(() => setDraft(color), [color]);

	useEffect(() => {
		if (draft.toLowerCase() === color.toLowerCase()) return;

		const timer = setTimeout(() => onChange(draft), SAVE_DELAY_MS);

		return () => clearTimeout(timer);
	}, [draft, color, onChange]);

	return (
		<label
			title="Change color"
			className="relative block size-6.5 cursor-pointer overflow-hidden rounded-control shadow-tab has-disabled:cursor-not-allowed"
			style={{ background: draft }}
		>
			<input
				aria-label={`Color of ${statusName}`}
				className="absolute inset-0 size-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
				type="color"
				value={draft}
				onChange={(event) => setDraft(event.target.value)}
			/>
		</label>
	);
}
