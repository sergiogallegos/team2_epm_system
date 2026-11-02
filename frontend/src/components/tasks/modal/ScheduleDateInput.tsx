import { ReactNode, useEffect, useState } from 'react';

interface ScheduleDateInputProps {
	label: string;
	value: string | null;
	onCommit: (value: string | null) => void;
}

/**
 * Date inputs report empty while a date is half-typed, so empty only clears the date once the
 * user leaves the field. A complete date saves at once.
 */
export function ScheduleDateInput({ label, value, onCommit }: ScheduleDateInputProps): ReactNode {
	const [draft, setDraft] = useState(value ?? '');

	useEffect(() => setDraft(value ?? ''), [value]);

	return (
		<input
			aria-label={label}
			className="rounded-control border border-line-strong bg-white px-2 py-1.25 text-caption"
			type="date"
			value={draft}
			onChange={(event) => {
				setDraft(event.target.value);

				if (event.target.value && event.target.value !== value) onCommit(event.target.value);
			}}
			onBlur={() => {
				if (!draft && value) onCommit(null);
			}}
		/>
	);
}
