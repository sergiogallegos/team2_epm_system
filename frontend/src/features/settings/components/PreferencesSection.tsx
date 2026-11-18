import { ReactNode } from 'react';
import { updateProject } from '../../../services/projects';
import { useAction } from '../../../hooks/useAction';
import { useProjectPermissions } from '../../projects/hooks/useProjectPermissions';
import { useSignedInSession } from '../../../context/useSession';
import { PROGRESS_COLORS, ProjectSummary } from '../../../types/models';
import { ErrorMessage } from '../../../components/common/ErrorMessage';
import { cx } from '../../../utils/cx';
import { SettingsHeading } from './SettingsHeading';
import { TransferOwnershipCard } from './TransferOwnershipCard';

const SWATCH_CLASS =
	'grid size-8 place-items-center rounded-full border-2 disabled:opacity-50 max-md:size-11';

interface ColorChoicesProps {
	selected: string | null;
	isDisabled: boolean;
	onSelect: (color: string | null) => void;
}

function ColorChoices({ selected, isDisabled, onSelect }: ColorChoicesProps): ReactNode {
	return (
		<div className="flex flex-wrap items-center gap-3">
			<button
				type="button"
				aria-pressed={selected === null}
				disabled={isDisabled}
				className={cx(
					'rounded-control border px-3 py-1.5 disabled:opacity-50 max-md:min-h-11',
					selected === null ? 'border-primary bg-primary-tint font-semibold' : 'border-line',
				)}
				onClick={() => onSelect(null)}
			>
				Status colors
			</button>
			{PROGRESS_COLORS.map((color) => (
				<button
					key={color}
					type="button"
					aria-label={`Use ${color} for every progress bar`}
					aria-pressed={selected === color}
					disabled={isDisabled}
					className={cx(SWATCH_CLASS, selected === color ? 'border-ink' : 'border-transparent')}
					onClick={() => onSelect(color)}
				>
					<span className="size-5.5 rounded-full" style={{ backgroundColor: color }} />
				</button>
			))}
		</div>
	);
}

interface PreferencesSectionProps {
	project: ProjectSummary;
	onSaved: () => Promise<void>;
}

/** The chosen color applies to everyone on the project, in List and Board. */
export function PreferencesSection({ project, onSaved }: PreferencesSectionProps): ReactNode {
	const { token } = useSignedInSession();
	const { canManage } = useProjectPermissions(project.myRole, project.status);
	const action = useAction();
	const save = (progressColor: string | null): void => {
		void action.run(async () => {
			await updateProject(token, project.id, { progressColor });
			await onSaved();
		});
	};

	return (
		<div className="flex flex-col gap-5">
			<SettingsHeading title="Preferences" text="How this project looks for everyone on it." />
			<section className="rounded-card border border-line bg-card px-6 py-4">
				<h3 className="mb-2.5 font-bold">Task progress bar color</h3>
				<ColorChoices
					selected={project.progressColor ?? null}
					isDisabled={!canManage || action.busy}
					onSelect={save}
				/>
				{action.error && <ErrorMessage>{action.error}</ErrorMessage>}
			</section>
			<TransferOwnershipCard project={project} onSaved={onSaved} />
		</div>
	);
}
