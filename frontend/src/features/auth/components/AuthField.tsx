import { ReactNode } from 'react';

interface AuthFieldProps {
	label: string;
	children: ReactNode;
}

export function AuthField({ label, children }: AuthFieldProps): ReactNode {
	return (
		<label className="flex flex-col gap-2 font-medium">
			{label}
			{children}
		</label>
	);
}
