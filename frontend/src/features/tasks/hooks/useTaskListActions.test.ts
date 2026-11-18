import { describe, expect, test } from 'vitest';
import { getNewAssignee } from './useTaskListActions';
import { UNASSIGNED_FILTER } from './useTaskQuery';

describe('getNewAssignee', () => {
	test('assigns a new task to the one selected member', () => {
		expect(getNewAssignee(['u1'])).toBe('u1');
	});

	test.each([[[]], [['u1', 'u2']], [[UNASSIGNED_FILTER]]])(
		'leaves it unassigned for %j',
		(assignees) => {
			expect(getNewAssignee(assignees)).toBeUndefined();
		},
	);
});
