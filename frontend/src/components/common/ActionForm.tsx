import { ReactNode } from 'react';
import { formValues } from '../../services/client';
import { useAction } from '../../hooks/useAction';
import { Button } from './Button';
import { ErrorMessage } from './ErrorMessage';
import { StatusMessage } from './StatusMessage';

interface ActionFormProps {
	children: ReactNode;
	label: string;
	onSave: (values: Record<string, string>) => Promise<void>;
}

/** Shared form behavior keeps feature screens focused on their fields. */
export function ActionForm({ children, label, onSave }: ActionFormProps): ReactNode {
	const action = useAction();

	return (
		<form
			className="mt-2"
			onSubmit={(event) => {
				event.preventDefault();
				const values = formValues(event.currentTarget);
				void action.run(() => onSave(values));
			}}
		>
			<fieldset disabled={action.busy}>
				{children}
				<Button type="submit">{action.busy ? 'Saving…' : label}</Button>
			</fieldset>
			{action.error && <ErrorMessage>{action.error}</ErrorMessage>}
			{action.message && <StatusMessage>{action.message}</StatusMessage>}
		</form>
	);
}
