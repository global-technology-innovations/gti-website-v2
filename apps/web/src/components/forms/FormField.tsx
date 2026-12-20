import type { ReactNode } from "react";

interface FormFieldProps {
	id: string;
	label: string;
	error?: string;
	children: ReactNode;
}

/** Поле з постійним підписом: коли людина вже друкує, видно, що саме питали. */
export function FormField({ id, label, error, children }: FormFieldProps) {
	return (
		<div className="w-full">
			<label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-primary">
				{label}
			</label>
			{children}
			{error ? (
				<p id={`${id}-error`} role="alert" className="mt-1 !text-xs !text-destructive">
					{error}
				</p>
			) : null}
		</div>
	);
}

export const fieldErrorProps = (id: string, error: unknown) => ({
	"aria-invalid": !!error,
	"aria-describedby": error ? `${id}-error` : undefined,
});
