import { ReactNode } from 'react';
import { PageContent } from '../components/ui/PageContent';
import { PageTitle } from '../components/ui/PageTitle';

interface ProjectTabPlaceholderProps {
	tabName: string;
}

/** Keeps each tab's URL stable and honest until its screen is built. */
export function ProjectTabPlaceholder({ tabName }: ProjectTabPlaceholderProps): ReactNode {
	return (
		<PageContent>
			<PageTitle>{tabName}</PageTitle>
			<p className="my-3 text-muted">This tab isn&apos;t available yet.</p>
		</PageContent>
	);
}
