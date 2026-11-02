import { ReactNode } from 'react';
import { formValues } from '../api/client';
import { useAction } from '../hooks/useAction';
import { Button } from './ui/Button';
import { ErrorMessage } from './ui/ErrorMessage';
import { StatusMessage } from './ui/StatusMessage';

interface ActionFormProps {
	children: ReactNode;
	label: string;
	onSave: (values: Record<string, string>) => Promise<void>;
	reset?: boolean;
}

/** Shared form behavior keeps feature screens focused on their fields. */
export function ActionForm({ children, label, onSave, reset = false }: ActionFormProps): ReactNode {
	const action = useAction();

	return (
		<form
			className="mt-2"
			onSubmit={(event) => {
				event.preventDefault();
				const form = event.currentTarget;
				void action.run(async () => {
					await onSave(formValues(form));

					if (reset) form.reset();
				});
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
