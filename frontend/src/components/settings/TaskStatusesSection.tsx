import { ReactNode } from 'react';
import { useSignedInSession } from '../../hooks/useSession';
import { useTaskStatusEditor } from '../../hooks/useTaskStatusEditor';
import { TaskStatuses } from '../../hooks/useTaskStatuses';
import { CATEGORY_DETAILS } from '../../types/taskStatuses';
import { Icon } from '../layout/Icon';
import { Button } from '../ui/Button';
import { ErrorMessage } from '../ui/ErrorMessage';
import { SettingsHeading } from './SettingsHeading';
import { TaskStatusCategoryCard } from './TaskStatusCategoryCard';

interface TaskStatusesSectionProps {
	projectId: string;
	taskStatuses: TaskStatuses;
	canManage: boolean;
}

/** Members can see how the project is set up; the disabled fieldset locks every control. */
export function TaskStatusesSection(props: TaskStatusesSectionProps): ReactNode {
	const { taskStatuses, canManage } = props;
	const { token } = useSignedInSession();
	const editor = useTaskStatusEditor(props.projectId, token, taskStatuses);
	const error = editor.error || taskStatuses.error;

	return (
		<div className="flex flex-col gap-5">
			<SettingsHeading
				title="Task statuses"
				text="Define the statuses your team uses, like “In Review” or “QA”. Each one belongs to a category, so progress, the board and reports keep working when you rename or add statuses."
			/>
			{canManage ? (
				<div>
					<Button size="small" onClick={editor.onAdd}>
						<Icon name="plus" size={16} />
						Add status
					</Button>
				</div>
			) : (
				<p className="text-caption text-muted">Only Owners and Managers can change statuses.</p>
			)}
			{error && <ErrorMessage>{error}</ErrorMessage>}
			<fieldset className="flex flex-col gap-5" disabled={!canManage}>
				{CATEGORY_DETAILS.map((detail) => (
					<TaskStatusCategoryCard
						key={detail.category}
						detail={detail}
						statuses={taskStatuses.statuses}
						editor={editor}
					/>
				))}
			</fieldset>
			<p className="text-caption text-muted">
				Turned-off statuses are hidden from pickers; tasks already using them keep it. The default
				status is what new tasks start with.
			</p>
		</div>
	);
}
