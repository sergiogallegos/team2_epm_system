import { ReactNode, useState } from 'react';
import { transferOwnership } from '../../../services/projects';
import { useAction } from '../../../hooks/useAction';
import { useProjectPermissions } from '../../projects/hooks/useProjectPermissions';
import { useSignedInSession } from '../../../context/useSession';
import { useUsers } from '../../../hooks/useUsers';
import { ProjectMember, ProjectSummary } from '../../../types/models';
import { Button } from '../../../components/common/Button';
import { ConfirmPrompt } from '../../../components/common/ConfirmPrompt';
import { ErrorMessage } from '../../../components/common/ErrorMessage';
import { FormField } from '../../../components/common/FormField';
import { Select } from '../../../components/common/Select';

interface TransferControlsProps {
	targetName: string | undefined;
	isLocked: boolean;
	isBusy: boolean;
	onConfirm: () => Promise<void>;
}

function TransferControls(props: TransferControlsProps): ReactNode {
	const { targetName, isLocked, isBusy, onConfirm } = props;
	const [isConfirming, setIsConfirming] = useState(false);

	if (!isConfirming || !targetName)
		return (
			<Button
				variant="secondary"
				disabled={isLocked || !targetName}
				onClick={() => setIsConfirming(true)}
			>
				Transfer…
			</Button>
		);

	return (
		<ConfirmPrompt
			message={`Make ${targetName} the Owner?`}
			keepLabel="Keep ownership"
			confirmLabel="Transfer ownership"
			confirmVariant="primary"
			isBusy={isBusy}
			onKeep={() => setIsConfirming(false)}
			onConfirm={() => void onConfirm().then(() => setIsConfirming(false))}
		/>
	);
}

interface NewOwnerSelectProps {
	candidates: ProjectMember[];
	userId: string;
	isLocked: boolean;
	onChange: (userId: string) => void;
}

function NewOwnerSelect({
	candidates,
	userId,
	isLocked,
	onChange,
}: NewOwnerSelectProps): ReactNode {
	return (
		<FormField label="New Owner">
			<Select disabled={isLocked} value={userId} onChange={(event) => onChange(event.target.value)}>
				<option value="">Select a member</option>
				{candidates.map((member) => (
					<option key={member.id} value={member.id}>
						{member.fullName}
					</option>
				))}
			</Select>
		</FormField>
	);
}

/** Says why the controls are locked, or that an administrator is acting without being the Owner. */
function OwnerNote({ canOwn, isOwner }: { canOwn: boolean; isOwner: boolean }): ReactNode {
	if (isOwner) return null;

	return (
		<p className="text-caption text-muted">
			{canOwn
				? "You aren't the Owner. Your administrator role lets you transfer it."
				: 'Only the Owner can do this.'}
		</p>
	);
}

interface TransferOwnershipCardProps {
	project: ProjectSummary;
	onSaved: () => Promise<void>;
}

/** Asks first, because only the new Owner can transfer it back. */
export function TransferOwnershipCard({ project, onSaved }: TransferOwnershipCardProps): ReactNode {
	const { token } = useSignedInSession();
	const { canOwn, isOwner, isReadOnly } = useProjectPermissions(project.myRole, project.status);
	const { users } = useUsers<ProjectMember>(`/projects/${project.id}/members`, token, project);
	const action = useAction();
	const [userId, setUserId] = useState('');
	const candidates = users.filter((member) => member.projectRole !== 'OWNER');
	const isLocked = !canOwn || isReadOnly;
	const confirm = (): Promise<void> =>
		action.run(async () => {
			await transferOwnership(token, project.id, userId);
			await onSaved();
			setUserId('');
		});

	return (
		<section className="rounded-card border border-line bg-card px-6 py-4">
			<h3 className="font-bold">Transfer ownership</h3>
			<p className="my-1.5 text-caption text-ink-secondary">
				You&apos;ll become a Manager. Only the new Owner can transfer it back.
			</p>
			<OwnerNote canOwn={canOwn} isOwner={isOwner} />
			<NewOwnerSelect
				candidates={candidates}
				userId={userId}
				isLocked={isLocked}
				onChange={setUserId}
			/>
			{action.error && <ErrorMessage>{action.error}</ErrorMessage>}
			<TransferControls
				targetName={candidates.find((member) => member.id === userId)?.fullName}
				isLocked={isLocked}
				isBusy={action.busy}
				onConfirm={confirm}
			/>
		</section>
	);
}
