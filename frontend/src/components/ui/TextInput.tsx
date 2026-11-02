import { InputHTMLAttributes, ReactNode } from 'react';
import { FIELD_CLASS } from './fieldClass';

export function TextInput(props: InputHTMLAttributes<HTMLInputElement>): ReactNode {
	return <input className={FIELD_CLASS} {...props} />;
}
