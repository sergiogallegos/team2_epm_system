import { ReactNode, SelectHTMLAttributes } from 'react';
import { FIELD_CLASS } from './fieldClass';

export function SelectInput(props: SelectHTMLAttributes<HTMLSelectElement>): ReactNode {
	return <select className={FIELD_CLASS} {...props} />;
}
