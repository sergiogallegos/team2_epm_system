import { ReactNode } from 'react';

interface StatusDefaultRadioProps {
	statusName: string;
	isDefault: boolean;
	isDisabled: boolean;
	onSelect: () => void;
}

export function StatusDefaultRadio(props: StatusDefaultRadioProps): ReactNode {
	return (
		<label
			title={props.isDisabled ? 'A cancelled status cannot be the default' : undefined}
			className="flex items-center gap-1.5 text-caption text-ink-secondary has-disabled:cursor-not-allowed has-disabled:opacity-50"
		>
			<input
				aria-label={`Make ${props.statusName} the default`}
				className="size-4 accent-primary"
				type="radio"
				checked={props.isDefault}
				disabled={props.isDisabled}
				onChange={props.onSelect}
			/>
			Default
		</label>
	);
}
