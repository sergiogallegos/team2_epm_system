import { ReactNode } from 'react';

interface FormFieldProps {
	label: string;
	children: ReactNode;
}

export function FormField({ label, children }: FormFieldProps): ReactNode {
	return (
		<label className="my-3 block font-medium">
			{label}
			{children}
		</label>
	);
}
