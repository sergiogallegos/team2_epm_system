import { ReactNode } from 'react';

interface AuthSubmitProps {
	label: string;
	busyLabel: string;
	isBusy: boolean;
	isDisabled?: boolean;
}

export function AuthSubmit({
	label,
	busyLabel,
	isBusy,
	isDisabled = false,
}: AuthSubmitProps): ReactNode {
	return (
		<button
			type="submit"
			className="mt-1 rounded-button bg-primary p-3.5 text-field font-semibold text-white shadow-submit enabled:hover:bg-primary-hover disabled:bg-disabled disabled:text-faint disabled:shadow-none"
			disabled={isBusy || isDisabled}
		>
			{isBusy ? busyLabel : label}
		</button>
	);
}
