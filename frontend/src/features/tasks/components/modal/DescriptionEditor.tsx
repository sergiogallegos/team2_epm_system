import { ReactNode } from 'react';

interface DescriptionEditorProps {
	value: string;
	onChange: (value: string) => void;
	onBlur: () => void;
}

export function DescriptionEditor({ value, onChange, onBlur }: DescriptionEditorProps): ReactNode {
	return (
		<textarea
			autoFocus
			aria-label="Description"
			className="min-h-40 resize-y rounded-input border-[1.5px] border-primary px-3.5 py-3 text-field"
			maxLength={2000}
			placeholder="Add details…"
			value={value}
			onChange={(event) => onChange(event.target.value)}
			onBlur={onBlur}
		/>
	);
}
