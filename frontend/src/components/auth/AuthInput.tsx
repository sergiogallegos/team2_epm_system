import { InputHTMLAttributes, ReactNode } from 'react';

/** Hiding the browser's own reveal icon leaves only the password field's toggle. */
export function AuthInput(props: InputHTMLAttributes<HTMLInputElement>): ReactNode {
	return (
		<input
			className="w-full rounded-input border border-auth-input-border bg-auth-input px-4 py-2.75 text-field font-normal focus:border-primary focus:bg-white [&::-ms-reveal]:hidden"
			required
			{...props}
		/>
	);
}
