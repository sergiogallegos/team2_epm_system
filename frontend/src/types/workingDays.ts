const WEEKDAY_SATURDAY = 6;

function parseDate(isoDate: string): Date {
	const [year, month, day] = isoDate.split('-').map(Number);

	return new Date(Date.UTC(year, month - 1, day));
}

function formatDate(date: Date): string {
	return date.toISOString().slice(0, 10);
}

function isWorkingDay(date: Date): boolean {
	const weekday = date.getUTCDay();

	return weekday !== 0 && weekday !== WEEKDAY_SATURDAY;
}

function nextDay(date: Date): Date {
	return new Date(date.getTime() + 86_400_000);
}

/** Monday to Friday, counting both end dates. Null when the range is incomplete or reversed. */
export function countWorkingDays(startDate: string | null, dueDate: string | null): number | null {
	if (!startDate || !dueDate || dueDate < startDate) return null;

	let count = 0;
	const end = parseDate(dueDate);

	for (let day = parseDate(startDate); day <= end; day = nextDay(day)) {
		if (isWorkingDay(day)) count += 1;
	}

	return count;
}

/** The due date of a task lasting this many working days. A weekend start counts from Monday. */
export function addWorkingDays(startDate: string, days: number): string {
	let day = parseDate(startDate);

	while (!isWorkingDay(day)) day = nextDay(day);

	for (let counted = 1; counted < days;) {
		day = nextDay(day);

		if (isWorkingDay(day)) counted += 1;
	}

	return formatDate(day);
}

/** Calendar days from today until a date; negative once it has passed. */
export function countDaysUntil(isoDate: string, today: string): number {
	return (parseDate(isoDate).getTime() - parseDate(today).getTime()) / 86_400_000;
}

/** Today's calendar date where the user is, which UTC could place on another day. */
export function getLocalToday(now = new Date()): string {
	const month = String(now.getMonth() + 1).padStart(2, '0');
	const day = String(now.getDate()).padStart(2, '0');

	return `${now.getFullYear()}-${month}-${day}`;
}
