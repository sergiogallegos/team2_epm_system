import { ReactNode } from 'react';
import { formValues } from '../api/client';
import { useAction } from '../hooks/useAction';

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
				<button type="submit">{action.busy ? 'Saving…' : label}</button>
			</fieldset>
			{action.error && <p role="alert">{action.error}</p>}
			{action.message && <p role="status">{action.message}</p>}
		</form>
	);
}
