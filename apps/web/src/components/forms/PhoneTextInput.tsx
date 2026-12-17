import { forwardRef, type InputHTMLAttributes } from "react";

/** Дехто набирає код країни як 00421. Замінюємо «00» на «+», поки бібліотека не прийняла це за місцевий номер. */
export const PhoneTextInput = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(function PhoneTextInput(
	{ onChange, ...props },
	ref
) {
	return (
		<input
			{...props}
			ref={ref}
			onChange={(event) => {
				event.target.value = event.target.value.replace(/^\s*0\s*0/, "+");
				onChange?.(event);
			}}
		/>
	);
});
