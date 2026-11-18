import { ReactNode } from 'react';
import { cx } from '../../utils/cx';

interface ToggleProps {
	label: string;
	isOn: boolean;
	isDisabled?: boolean;
	onChange: (isOn: boolean) => void;
}

export function Toggle({ label, isOn, isDisabled, onChange }: ToggleProps): ReactNode {
	return (
		<button
			type="button"
			role="switch"
			aria-label={label}
			aria-checked={isOn}
			disabled={isDisabled}
			className={cx(
				'relative h-5.5 w-10 flex-none rounded-full transition-colors disabled:opacity-50',
				isOn ? 'bg-primary' : 'bg-control-border',
			)}
			onClick={() => onChange(!isOn)}
		>
			<span
				className={cx(
					'absolute top-0.5 size-4.5 rounded-full bg-card shadow-tab transition-[left]',
					isOn ? 'left-5' : 'left-0.5',
				)}
			/>
		</button>
	);
}
