import { expect, test } from 'vitest';
import { cx } from './cx';

test('joins class names and skips false and undefined values', () => {
	expect(cx('flex', false, undefined, 'gap-2')).toBe('flex gap-2');
});
