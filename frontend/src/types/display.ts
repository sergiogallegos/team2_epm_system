const PROJECT_COLOR_CLASSES = ['bg-project-1', 'bg-project-2', 'bg-project-3', 'bg-project-4'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Two letters for an avatar, from the first two words of a name. */
export function getInitials(fullName: string): string {
	return fullName
		.trim()
		.split(/\s+/)
		.slice(0, 2)
		.map((word) => word.charAt(0))
		.join('')
		.toUpperCase();
}

/** Two letters for a project avatar, skipping punctuation. */
export function getProjectKey(name: string): string {
	return name
		.replace(/[^\p{L}\p{N}]/gu, '')
		.slice(0, 2)
		.toUpperCase();
}

/** The same project always gets the same color, without storing one. */
export function getProjectColorClass(projectId: string): string {
	const sum = [...projectId].reduce((total, character) => total + character.charCodeAt(0), 0);

	return PROJECT_COLOR_CLASSES[sum % PROJECT_COLOR_CLASSES.length];
}

/** Calendar dates are read as text, so no timezone can move them to another day. */
export function formatDateWithYear(isoDate: string): string {
	const [year, month, day] = isoDate.split('-');

	return `${MONTHS[Number(month) - 1]} ${Number(day)}, ${year}`;
}

/** The short form used in task lists, such as Nov 13. */
export function formatShortDate(isoDate: string | null): string {
	if (!isoDate) return '—';

	const [, month, day] = isoDate.split('-');

	return `${MONTHS[Number(month) - 1]} ${Number(day)}`;
}

/** A count with its noun, such as "1 task" or "3 tasks". */
export function countOf(count: number, noun: string): string {
	return `${count} ${noun}${count === 1 ? '' : 's'}`;
}
