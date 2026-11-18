import { ReactNode } from 'react';
import { useAction } from '../../../hooks/useAction';
import { useAccount } from '../hooks/useAccount';
import { ErrorMessage } from '../../../components/common/ErrorMessage';
import { StatusMessage } from '../../../components/common/StatusMessage';
import { Toggle } from '../../../components/common/Toggle';
import { SettingsHeading } from './SettingsHeading';

export function PrivacySection(): ReactNode {
	const { account, error, onSave } = useAccount();
	const action = useAction();

	if (error) return <ErrorMessage>{error}</ErrorMessage>;
	if (!account) return <StatusMessage>Loading your account…</StatusMessage>;

	return (
		<div className="flex flex-col gap-5">
			<SettingsHeading title="Privacy" text="What your teammates can see." />
			<section className="flex items-start justify-between gap-4 rounded-card border border-line bg-card px-6 py-4">
				<div>
					<p className="font-medium">Show my email to project members.</p>
					<p className="text-caption text-muted">
						When off, teammates see only your name. Owners and Managers can still see it.
					</p>
				</div>
				<Toggle
					label="Show my email to project members"
					isOn={account.showEmail}
					onChange={(showEmail) => void action.run(() => onSave({ showEmail }))}
				/>
			</section>
			{action.error && <ErrorMessage>{action.error}</ErrorMessage>}
		</div>
	);
}
