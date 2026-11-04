import { ReactNode } from 'react';

/** A placeholder until the team has a logo asset. */
export function LogoMark(): ReactNode {
	return (
		<span className="grid size-7 place-items-center rounded-control border-[1.5px] border-dashed border-faint text-logo font-normal text-muted">
			Logo
		</span>
	);
}
