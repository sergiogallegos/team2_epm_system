import { ReactNode } from 'react';
import { TextInput } from '../../../components/common/TextInput';

interface TeamHeaderProps {
	projectName: string;
	memberCount: number;
	search: string;
	onSearchChange: (search: string) => void;
	action: ReactNode;
}

export function TeamHeader(props: TeamHeaderProps): ReactNode {
	return (
		<header className="mb-3.5 flex flex-wrap items-center justify-between gap-3">
			<div>
				<h1 className="text-lg font-bold tracking-wide uppercase">
					Members{' '}
					<span className="text-field font-normal tracking-normal text-muted normal-case">
						{props.memberCount} in this project
					</span>
				</h1>
				<p className="text-caption text-muted">Roles here apply only to {props.projectName}.</p>
			</div>
			<div className="flex flex-wrap items-center gap-2.5 max-md:w-full">
				<span className="w-72 max-md:w-full">
					<TextInput
						type="search"
						aria-label="Search members"
						placeholder="Search by name or email…"
						value={props.search}
						onChange={(event) => props.onSearchChange(event.target.value)}
					/>
				</span>
				{props.action}
			</div>
		</header>
	);
}
