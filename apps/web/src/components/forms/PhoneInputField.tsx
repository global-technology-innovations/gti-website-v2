"use client";

import { fieldClassName } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import dynamic from "next/dynamic";

const PLACEHOLDER = "900 123 456";
const className = cn(fieldClassName, "p-0 focus-within:border-secondary focus-within:ring-2 focus-within:ring-secondary/20");

// Динамічний імпорт PhoneInput без SSR
const PhoneInput = dynamic(() => import("./PhoneInputWithFlags"), {
	ssr: false,
	loading: () => <input type="tel" placeholder={PLACEHOLDER} className={fieldClassName} disabled />,
});

interface PhoneInputFieldProps {
	id: string;
	value: string;
	onChange: (value?: string) => void;
	onBlur: () => void;
	"aria-invalid"?: boolean;
	"aria-describedby"?: string;
}

export default function PhoneInputField({ value, "aria-invalid": isInvalid, ...props }: PhoneInputFieldProps) {
	return (
		<PhoneInput
			{...props}
			// Порожній рядок бібліотека вважає новим значенням і стирає вже набраний код країни.
			value={value || undefined}
			placeholder={PLACEHOLDER}
			aria-invalid={isInvalid}
			className={cn(className, isInvalid && "border-destructive")}
		/>
	);
}
