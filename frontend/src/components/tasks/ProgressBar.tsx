import { ReactNode } from 'react';
import { cx } from '../ui/cx';

interface ProgressBarProps {
	progress: number;
}

export function ProgressBar({ progress }: ProgressBarProps): ReactNode {
	return (
		<span className="flex items-center gap-2.5 max-md:w-full">
			<span className="h-1.5 flex-1 overflow-hidden rounded-full bg-progress-track">
				<span
					className={cx(
						'block h-full rounded-full',
						progress >= 100 ? 'bg-status-done' : 'bg-primary',
					)}
					style={{ width: `${progress}%` }}
				/>
			</span>
			<span className="w-8.5 text-right text-xs text-ink-secondary tabular-nums">{progress}%</span>
		</span>
	);
}
