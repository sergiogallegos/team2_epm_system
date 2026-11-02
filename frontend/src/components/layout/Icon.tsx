import { ReactNode } from 'react';

const ICON_PATHS = {
	'chevron-down': 'm6 9 6 6 6-6',
	'chevron-left': 'm15 18-6-6 6-6',
	'chevron-right': 'm9 18 6-6-6-6',
	close: 'M18 6 6 18M6 6l12 12',
	eye: 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7ZM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z',
	'eye-off':
		'M10.6 5.1A10.6 10.6 0 0 1 12 5c6.4 0 10 7 10 7a18 18 0 0 1-2.6 3.5M6.6 6.6A17.6 17.6 0 0 0 2 12s3.6 7 10 7a9.7 9.7 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2M2 2l20 20',
	menu: 'M4 6h16M4 12h16M4 18h16',
} as const;

interface IconProps {
	name: keyof typeof ICON_PATHS;
	size?: number;
}

/** Inline icons keep the shell free of an icon-library dependency. */
export function Icon({ name, size = 18 }: IconProps): ReactNode {
	return (
		<svg
			width={size}
			height={size}
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
		>
			<path d={ICON_PATHS[name]} />
		</svg>
	);
}
