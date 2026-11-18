import { ReactNode, useEffect, useState } from 'react';
import { cx } from '../../../../utils/cx';

interface StatusNameInputProps {
	name: string;
	isActive: boolean;
	onSave: (name: string) => void;
}

/** Saves on leaving the field. A blank name is refused and the saved one comes back. */
export function StatusNameInput({ name, isActive, onSave }: StatusNameInputProps): ReactNode {
	const [draft, setDraft] = useState(name);

	useEffect(() => setDraft(name), [name]);

	function commit(): void {
		const trimmed = draft.trim();

		if (trimmed && trimmed !== name) onSave(trimmed);
		else setDraft(name);
	}

	return (
		<input
			aria-label={`Name of ${name}`}
			className={cx(
				'w-full min-w-0 rounded-control border border-line-strong bg-card px-3 py-2 focus:border-primary',
				!isActive && 'text-faint',
			)}
			maxLength={40}
			value={draft}
			onChange={(event) => setDraft(event.target.value)}
			onBlur={commit}
		/>
	);
}
