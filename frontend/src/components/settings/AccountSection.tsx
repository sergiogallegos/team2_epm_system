import { ReactNode, useState } from 'react';
import { useAction } from '../../hooks/useAction';
import { useAccount } from '../../hooks/useAccount';
import { useSignedInSession } from '../../hooks/useSession';
import { formatDateWithYear } from '../../types/display';
import { getLocalToday } from '../../types/workingDays';
import { Button } from '../ui/Button';
import { ErrorMessage } from '../ui/ErrorMessage';
import { FormField } from '../ui/FormField';
import { StatusMessage } from '../ui/StatusMessage';
import { TextInput } from '../ui/TextInput';
import { ChangePasswordCard } from './ChangePasswordCard';
import { SettingsHeading } from './SettingsHeading';

interface NameFieldProps {
	savedName: string;
	onSave: (fullName: string) => Promise<void>;
}

function NameField({ savedName, onSave }: NameFieldProps): ReactNode {
	const action = useAction();
	const [fullName, setFullName] = useState(savedName);
	const trimmed = fullName.trim();

	return (
		<>
			<FormField label="Full name">
				<TextInput
					maxLength={120}
					value={fullName}
					onChange={(event) => setFullName(event.target.value)}
					onBlur={() => trimmed && trimmed !== savedName && void action.run(() => onSave(trimmed))}
				/>
			</FormField>
			{!trimmed && <ErrorMessage>Enter your name.</ErrorMessage>}
			{action.error && <ErrorMessage>{action.error}</ErrorMessage>}
		</>
	);
}

/** Email stays read-only: it is unverified, and invitations are matched against it. */
export function AccountSection(): ReactNode {
	const { onSignOut } = useSignedInSession();
	const { account, error, onSave } = useAccount();

	if (error) return <ErrorMessage>{error}</ErrorMessage>;
	if (!account) return <StatusMessage>Loading your account…</StatusMessage>;

	return (
		<div className="flex flex-col gap-5">
			<SettingsHeading title="Account" text="Your details on every project." />
			<section className="rounded-card border border-line bg-white px-6 py-3">
				<NameField savedName={account.fullName} onSave={(fullName) => onSave({ fullName })} />
				<FormField label="Email">
					<TextInput readOnly disabled value={account.email} />
				</FormField>
				<p className="my-3 text-caption text-muted">
					Member since {formatDateWithYear(getLocalToday(new Date(account.createdAt)))}
				</p>
			</section>
			<ChangePasswordCard />
			<div>
				<Button variant="secondary" onClick={onSignOut}>
					Sign out
				</Button>
			</div>
		</div>
	);
}
