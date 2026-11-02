import { TaskStatus } from '../common/types';
import {
	getDefaultError,
	getDeleteError,
	getStatusChangeError,
	pickFirstInCategory,
	pickNeighbor,
	sortStatuses,
	StatusFacts,
} from './task-status.rules';

const { TODO, IN_PROGRESS, DONE, CANCELLED } = TaskStatus;

const status = (
	id: string,
	category: TaskStatus,
	extra: Partial<StatusFacts> = {},
): StatusFacts => ({
	id,
	category,
	isActive: true,
	isDefault: false,
	position: 0,
	...extra,
});

const TODO_DEFAULT = status('todo', TODO, { isDefault: true, position: 0 });
const BACKLOG = status('backlog', TODO, { position: 1 });
const DOING = status('doing', IN_PROGRESS, { position: 2 });
const REVIEW = status('review', IN_PROGRESS, { position: 3 });
const DONE_STATUS = status('done', DONE, { position: 4 });
const ALL = [TODO_DEFAULT, BACKLOG, DOING, REVIEW, DONE_STATUS];

describe('sortStatuses', () => {
	test('orders by category and then position', () => {
		const shuffled = [
			status('cancelled', CANCELLED),
			status('b', TODO, { position: 5 }),
			status('done', DONE),
			status('a', TODO, { position: 1 }),
		];
		expect(sortStatuses(shuffled).map((item) => item.id)).toEqual(['a', 'b', 'done', 'cancelled']);
	});
});

describe('getStatusChangeError', () => {
	test('the default cannot be turned off', () => {
		expect(getStatusChangeError(TODO_DEFAULT, ALL, { isActive: false })).toContain('turned off');
	});

	test('another status can be turned off', () => {
		expect(getStatusChangeError(BACKLOG, ALL, { isActive: false })).toBeNull();
	});

	test('the default cannot become cancelled', () => {
		expect(getStatusChangeError(TODO_DEFAULT, ALL, { category: CANCELLED })).toContain('cancelled');
	});

	test('the default can move to another open category', () => {
		expect(getStatusChangeError(TODO_DEFAULT, ALL, { category: IN_PROGRESS })).toBeNull();
	});

	test('the last status in a category cannot leave it', () => {
		expect(getStatusChangeError(DONE_STATUS, ALL, { category: TODO })).toContain('at least one');
	});

	test('a status can leave a category that keeps another', () => {
		expect(getStatusChangeError(REVIEW, ALL, { category: DONE })).toBeNull();
	});

	test('keeping the same category is always fine', () => {
		expect(getStatusChangeError(DONE_STATUS, ALL, { category: DONE })).toBeNull();
	});
});

describe('getDefaultError', () => {
	test('a cancelled status cannot be the default', () => {
		expect(getDefaultError(CANCELLED)).not.toBeNull();
	});

	test.each([TODO, IN_PROGRESS, DONE])('%s can be the default', (category) => {
		expect(getDefaultError(category)).toBeNull();
	});
});

describe('getDeleteError', () => {
	test('the default cannot be deleted', () => {
		expect(getDeleteError(TODO_DEFAULT, ALL)).toContain('default');
	});

	test('the last in a category cannot be deleted', () => {
		expect(getDeleteError(DONE_STATUS, ALL)).toContain('at least one');
	});

	test('another status can be deleted', () => {
		expect(getDeleteError(REVIEW, ALL)).toBeNull();
	});
});

describe('pickFirstInCategory', () => {
	test('takes the first by position', () => {
		expect(pickFirstInCategory(ALL, IN_PROGRESS)?.id).toBe('doing');
	});

	test('skips an excluded status', () => {
		expect(pickFirstInCategory(ALL, IN_PROGRESS, 'doing')?.id).toBe('review');
	});

	test('prefers an active status', () => {
		const statuses = [
			status('off', DONE, { isActive: false }),
			status('on', DONE, { position: 1 }),
		];
		expect(pickFirstInCategory(statuses, DONE)?.id).toBe('on');
	});

	test('falls back to an inactive one rather than nothing', () => {
		expect(pickFirstInCategory([status('off', DONE, { isActive: false })], DONE)?.id).toBe('off');
	});
});

describe('pickNeighbor', () => {
	test('finds the one above within the category', () => {
		expect(pickNeighbor(ALL, REVIEW, 'up')?.id).toBe('doing');
	});

	test('stops at the top of the category', () => {
		expect(pickNeighbor(ALL, DOING, 'up')).toBeUndefined();
	});

	test('stops at the bottom of the category', () => {
		expect(pickNeighbor(ALL, REVIEW, 'down')).toBeUndefined();
	});
});
