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
	more: 'M12 5h.01M12 12h.01M12 19h.01',
	check: 'M20 6 9 17l-5-5',
	calendar: 'M3 6h18v15H3zM3 10h18M8 3v4M16 3v4',
	clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5l3 2',
	flag: 'M5 21V4h12l-2 4 2 4H5',
	grip: 'M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01',
	lock: 'M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4',
	pencil: 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z',
	plus: 'M12 5v14M5 12h14',
	search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM21 21l-4.3-4.3',
	trash: 'M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15',
	'user-plus':
		'M15 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M8.5 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM19 8v6M22 11h-6',
	users:
		'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8',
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
