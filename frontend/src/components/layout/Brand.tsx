import { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { LogoMark } from '../common/LogoMark';

export function Brand(): ReactNode {
	return (
		<Link className="flex items-center gap-2.5 text-brand font-bold text-ink" to="/">
			<LogoMark />
			<span className="max-md:hidden">EPMS</span>
		</Link>
	);
}
