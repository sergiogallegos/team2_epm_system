import { ReactNode, useEffect } from 'react';
import { useSignedInSession } from '../../../../context/useSession';
import { useTaskStatusEditor } from '../../hooks/useTaskStatusEditor';
import { TaskStatuses } from '../../../tasks/hooks/useTaskStatuses';
import { CATEGORY_DETAILS } from '../../../tasks/taskStatuses';
import { ErrorMessage } from '../../../../components/common/ErrorMessage';
import { AddStatusControl } from './AddStatusControl';
import { SettingsHeading } from '../SettingsHeading';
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
	const { onRefresh } = taskStatuses;

	// Tasks may have moved since these loaded, and the delete warning counts them.
	useEffect(() => {
		onRefresh().catch(() => undefined);
	}, [onRefresh]);

	return (
		<div className="flex flex-col gap-5">
			<SettingsHeading
				title="Task statuses"
				text="Define the statuses your team uses, like “In Review” or “QA”. Each one belongs to a category, so progress, the board and reports keep working when you rename or add statuses."
			/>
			<AddStatusControl canManage={canManage} onAdd={editor.onAdd} />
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
