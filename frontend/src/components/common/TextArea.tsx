import { ReactNode, TextareaHTMLAttributes } from 'react';
import { cx } from '../../utils/cx';
import { FIELD_CLASS } from './fieldClass';

export function TextArea(props: TextareaHTMLAttributes<HTMLTextAreaElement>): ReactNode {
	return <textarea className={cx(FIELD_CLASS, 'min-h-19 resize-y')} {...props} />;
}
