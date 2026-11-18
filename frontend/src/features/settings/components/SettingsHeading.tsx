import { ReactNode } from 'react';

interface SettingsHeadingProps {
	title: string;
	text: string;
}

export function SettingsHeading({ title, text }: SettingsHeadingProps): ReactNode {
	return (
		<div className="flex flex-col gap-1.5">
			<h2 className="text-task-title font-bold">{title}</h2>
			<p className="text-field text-ink-secondary">{text}</p>
		</div>
	);
}
