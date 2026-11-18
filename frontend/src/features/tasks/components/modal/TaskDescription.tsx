import { ReactNode, useState } from 'react';
import { Icon } from '../../../../components/common/Icon';
import { Button } from '../../../../components/common/Button';
import { DescriptionEditor } from './DescriptionEditor';

interface TaskDescriptionProps {
	description: string;
	canEdit: boolean;
	onSave: (description: string) => void;
}

/** Saved when leaving the field, so Done, clicking elsewhere, and Esc all keep the text. */
export function TaskDescription({ description, canEdit, onSave }: TaskDescriptionProps): ReactNode {
	const [isEditing, setIsEditing] = useState(false);
	const [draft, setDraft] = useState(description);

	function startEditing(): void {
		if (!canEdit) return;

		setDraft(description);
		setIsEditing(true);
	}

	function commit(): void {
		if (draft !== description) onSave(draft);
	}

	return (
		<div className="flex flex-col gap-4 overflow-auto px-7 py-6">
			<div className="flex items-center justify-between">
				<h3 className="text-lg font-bold">Description</h3>
				{canEdit && (
					<Button
						size="small"
						variant="secondary"
						onClick={() => (isEditing ? setIsEditing(false) : startEditing())}
					>
						<Icon name="pencil" size={14} />
						{isEditing ? 'Done' : 'Edit'}
					</Button>
				)}
			</div>
			{isEditing ? (
				<DescriptionEditor value={draft} onChange={setDraft} onBlur={commit} />
			) : (
				<p
					className={description ? 'text-field whitespace-pre-wrap' : 'text-field text-faint'}
					onClick={startEditing}
				>
					{description || (canEdit ? 'Add details…' : 'No description.')}
				</p>
			)}
		</div>
	);
}
