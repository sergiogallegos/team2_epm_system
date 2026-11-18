import { ReactNode } from 'react';
import { cx } from '../../../utils/cx';

function getFillClass(progress: number, isCancelled: boolean): string {
	if (isCancelled) return 'bg-status-todo';

	return progress >= 100 ? 'bg-status-done' : 'bg-primary';
}

interface ProgressBarProps {
	progress: number;
	isCancelled?: boolean;
	/** The project's one bar color; otherwise status colors apply. */
	color?: string | null;
}

export function ProgressBar({ progress, isCancelled = false, color }: ProgressBarProps): ReactNode {
	const projectColor = color && !isCancelled ? { backgroundColor: color } : undefined;

	return (
		<span className="flex items-center gap-2 max-md:w-full">
			<span className="h-1.5 max-w-15 flex-1 overflow-hidden rounded-full bg-progress-track">
				<span
					className={cx('block h-full rounded-full', getFillClass(progress, isCancelled))}
					style={{ width: `${progress}%`, ...projectColor }}
				/>
			</span>
			<span className="w-8.5 text-right text-xs text-ink-secondary tabular-nums">{progress}%</span>
		</span>
	);
}
