/** Joins conditional class names. Prettier sorts Tailwind classes inside its strings. */
export function cx(...classes: (string | false | undefined)[]): string {
	return classes.filter(Boolean).join(' ');
}
