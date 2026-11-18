import { ReactNode, useState } from 'react';
import { useAction } from '../../../hooks/useAction';
import { useAccount } from '../hooks/useAccount';
import { useSignedInSession } from '../../../context/useSession';
import { formatDateWithYear } from '../../../utils/display';
import { getLocalToday } from '../../../utils/workingDays';
import { Button } from '../../../components/common/Button';
import { ErrorMessage } from '../../../components/common/ErrorMessage';
import { FormField } from '../../../components/common/FormField';
import { StatusMessage } from '../../../components/common/StatusMessage';
import { TextInput } from '../../../components/common/TextInput';
import { ChangePasswordCard } from './ChangePasswordCard';
import { SettingsHeading } from './SettingsHeading';

interface NameFieldProps {
	label: string;
	autoComplete: string;
	savedName: string;
	onSave: (name: string) => Promise<void>;
}

/** Decision 44. Saves on blur; a name part can't be left blank. */
function NameField({ label, autoComplete, savedName, onSave }: NameFieldProps): ReactNode {
	const action = useAction();
	const [name, setName] = useState(savedName);
	const trimmed = name.trim();

	return (
		<div>
			<FormField label={label}>
				<TextInput
					maxLength={60}
					autoComplete={autoComplete}
					value={name}
					onChange={(event) => setName(event.target.value)}
					onBlur={() => trimmed && trimmed !== savedName && void action.run(() => onSave(trimmed))}
				/>
			</FormField>
			{!trimmed && <ErrorMessage>Enter your {label.toLowerCase()}.</ErrorMessage>}
			{action.error && <ErrorMessage>{action.error}</ErrorMessage>}
		</div>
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
			<section className="rounded-card border border-line bg-card px-6 py-3">
				<div className="grid grid-cols-2 gap-x-4 max-md:grid-cols-1">
					<NameField
						label="First name"
						autoComplete="given-name"
						savedName={account.firstName}
						onSave={(firstName) => onSave({ firstName })}
					/>
					<NameField
						label="Last name"
						autoComplete="family-name"
						savedName={account.lastName}
						onSave={(lastName) => onSave({ lastName })}
					/>
				</div>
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
					Log out
				</Button>
			</div>
		</div>
	);
}
